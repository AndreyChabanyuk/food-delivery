import {
  BadGatewayException,
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { CreateOrderDto, OrderLineDto } from './dto/order.dto';

const orderInclude = {
  menuItem: {
    include: {
      category: { include: { menu: { include: { restaurant: true } } } },
    },
  },
} satisfies Prisma.MenuItemVariantInclude;

type PricedLine = {
  variantId: string;
  quantity: number;
  price: number;
  name: string;
  variantName: string;
  restaurantId: string;
  restaurantName: string;
  deliveryMinMinutes: number;
  deliveryMaxMinutes: number;
};

@Injectable()
export class OrdersService {
  constructor(private readonly prisma: PrismaService) {}

  private get yooKassaCredentials() {
    const shopId = process.env.YOOKASSA_SHOP_ID;
    const secretKey = process.env.YOOKASSA_SECRET_KEY;
    return shopId && secretKey ? { shopId, secretKey } : null;
  }

  async quote(items: OrderLineDto[]) {
    const lines = await this.priceItems(items);
    const grouped = this.groupLines(lines);
    const itemsTotal = lines.reduce(
      (sum, line) => sum + line.price * line.quantity,
      0,
    );
    const deliveryFee = itemsTotal >= 1500 ? 0 : itemsTotal > 1000 ? 130 : 199;
    const minMinutes = Math.max(
      ...grouped.map((group) => group.deliveryMinMinutes),
    );
    const maxMinutes = Math.max(
      ...grouped.map((group) => group.deliveryMaxMinutes),
    );
    return {
      restaurants: grouped.map(
        ({
          restaurantId,
          restaurantName,
          deliveryMinMinutes,
          deliveryMaxMinutes,
          items: restaurantItems,
        }) => ({
          restaurantId,
          restaurantName,
          deliveryMinMinutes,
          deliveryMaxMinutes,
          items: restaurantItems,
          subtotal: restaurantItems.reduce(
            (sum, line) => sum + line.price * line.quantity,
            0,
          ),
        }),
      ),
      itemsTotal,
      deliveryFee,
      total: itemsTotal + deliveryFee,
      deliveryMinMinutes: minMinutes,
      deliveryMaxMinutes: maxMinutes,
      onlinePaymentEnabled: Boolean(this.yooKassaCredentials),
    };
  }

  async create(body: CreateOrderDto, userId?: string) {
    if ((body.latitude === undefined) !== (body.longitude === undefined)) {
      throw new BadRequestException('Координаты адреса должны быть переданы вместе');
    }
    if (body.paymentMethod === 'ONLINE' && !this.yooKassaCredentials) {
      throw new BadRequestException('Онлайн-оплата пока не настроена');
    }
    const quote = await this.quote(body.items);
    const key = body.idempotencyKey;
    const existing = await this.prisma.orderGroup.findUnique({
      where: { idempotencyKey: key },
    });
    if (existing) return this.get(existing.id);

    const items = quote.restaurants;
    const created = await this.prisma.$transaction(async (tx) => {
      return tx.orderGroup.create({
        data: {
          customerName: body.customerName.trim(),
          phone: body.phone.trim(),
          street: body.street.trim(),
          house: body.house.trim(),
          latitude: body.latitude,
          longitude: body.longitude,
          apartment: body.apartment?.trim() || null,
          entrance: body.entrance?.trim() || null,
          comment: body.comment?.trim() || null,
          itemsTotal: quote.itemsTotal,
          deliveryFee: quote.deliveryFee,
          totalPrice: quote.total,
          deliveryMinMinutes: quote.deliveryMinMinutes,
          deliveryMaxMinutes: quote.deliveryMaxMinutes,
          paymentMethod: body.paymentMethod,
          paymentStatus:
            body.paymentMethod === 'ONLINE' ? 'PENDING' : 'NOT_REQUIRED',
          idempotencyKey: key,
          userId: userId ?? null,
          orders: {
            create: items.map((group) => ({
              restaurantId: group.restaurantId,
              totalPrice: group.subtotal,
              userId: userId ?? null,
              items: {
                create: group.items.map((line) => ({
                  variantId: line.variantId,
                  quantity: line.quantity,
                  price: line.price * line.quantity,
                  itemName: line.name,
                  variantName: line.variantName,
                })),
              },
            })),
          },
        },
        include: {
          orders: {
            include: { restaurant: { select: { id: true, name: true } } },
          },
        },
      });
    });
    if (body.paymentMethod !== 'ONLINE') return created;

    return this.createYooKassaPayment(created.id);
  }

  async getPaymentStatus(id: string) {
    const group = await this.prisma.orderGroup.findUnique({ where: { id } });
    if (!group) throw new NotFoundException('Заказ не найден');

    if (group.paymentMethod === 'ONLINE' && group.paymentProviderId) {
      const payment = await this.fetchYooKassaPayment(group.paymentProviderId);
      await this.syncPayment(group.id, payment);
    }

    const updated = await this.prisma.orderGroup.findUniqueOrThrow({
      where: { id },
      select: {
        id: true,
        paymentMethod: true,
        paymentStatus: true,
        totalPrice: true,
      },
    });
    return updated;
  }

  async handleYooKassaNotification(notification: {
    event: string;
    object: { id: string };
  }) {
    if (
      ![
        'payment.succeeded',
        'payment.canceled',
        'payment.waiting_for_capture',
      ].includes(notification.event)
    ) {
      return { received: true };
    }

    const payment = await this.fetchYooKassaPayment(notification.object.id);
    let group = await this.prisma.orderGroup.findUnique({
      where: { paymentProviderId: notification.object.id },
    });
    if (!group && payment.metadata?.orderGroupId) {
      group = await this.prisma.orderGroup.findUnique({
        where: { id: payment.metadata.orderGroupId },
      });
      if (
        group &&
        !group.paymentProviderId &&
        group.paymentMethod === 'ONLINE'
      ) {
        await this.prisma.orderGroup.updateMany({
          where: { id: group.id, paymentProviderId: null },
          data: { paymentProviderId: payment.id },
        });
      }
    }
    if (!group) return { received: true };

    await this.syncPayment(group.id, payment);
    return { received: true };
  }

  private async createYooKassaPayment(orderGroupId: string) {
    const credentials = this.yooKassaCredentials;
    if (!credentials)
      throw new BadRequestException('Онлайн-оплата пока не настроена');

    const group = await this.prisma.orderGroup.findUniqueOrThrow({
      where: { id: orderGroupId },
    });
    if (group.paymentProviderId && group.paymentConfirmationUrl) return group;

    const appUrl = process.env.APP_URL ?? 'http://localhost:3000';
    let response: Response;
    try {
      response = await fetch('https://api.yookassa.ru/v3/payments', {
        method: 'POST',
        headers: {
          Authorization: this.getYooKassaAuthorization(credentials),
          'Content-Type': 'application/json',
          'Idempotence-Key': orderGroupId,
        },
        body: JSON.stringify({
          amount: { value: group.totalPrice.toFixed(2), currency: 'RUB' },
          capture: true,
          confirmation: {
            type: 'redirect',
            return_url: `${appUrl}/checkout?orderId=${encodeURIComponent(orderGroupId)}`,
          },
          description: `Заказ ${orderGroupId}`,
          metadata: { orderGroupId },
        }),
      });
    } catch {
      await this.failPayment(orderGroupId);
      throw new BadGatewayException(
        'Не удалось связаться с платёжным сервисом',
      );
    }

    if (!response.ok) {
      await this.failPayment(orderGroupId);
      throw new BadGatewayException('Платёжный сервис не смог создать оплату');
    }

    const payment = (await response.json()) as YooKassaPayment;
    const confirmationUrl = payment.confirmation?.confirmation_url;
    if (!payment.id || !confirmationUrl) {
      await this.failPayment(orderGroupId);
      throw new BadGatewayException('Платёжный сервис вернул неполные данные');
    }

    return this.prisma.orderGroup.update({
      where: { id: orderGroupId },
      data: {
        paymentProviderId: payment.id,
        paymentConfirmationUrl: confirmationUrl,
      },
    });
  }

  private async fetchYooKassaPayment(
    paymentId: string,
  ): Promise<YooKassaPayment> {
    const credentials = this.yooKassaCredentials;
    if (!credentials)
      throw new BadRequestException('Онлайн-оплата пока не настроена');
    let response: Response;
    try {
      response = await fetch(
        `https://api.yookassa.ru/v3/payments/${encodeURIComponent(paymentId)}`,
        {
          headers: {
            Authorization: this.getYooKassaAuthorization(credentials),
          },
        },
      );
    } catch {
      throw new BadGatewayException('Не удалось проверить статус оплаты');
    }
    if (!response.ok)
      throw new BadGatewayException('Не удалось проверить статус оплаты');
    return (await response.json()) as YooKassaPayment;
  }

  private async syncPayment(orderGroupId: string, payment: YooKassaPayment) {
    const group = await this.prisma.orderGroup.findUnique({
      where: { id: orderGroupId },
    });
    if (!group || group.paymentProviderId !== payment.id) return;

    const expectedAmount = group.totalPrice.toFixed(2);
    if (
      payment.amount?.currency !== 'RUB' ||
      payment.amount.value !== expectedAmount
    ) {
      return;
    }

    if (payment.status === 'succeeded' && payment.paid) {
      await this.prisma.orderGroup.updateMany({
        where: { id: group.id, paymentStatus: 'PENDING' },
        data: { paymentStatus: 'PAID' },
      });
    } else if (payment.status === 'canceled') {
      await this.failPayment(group.id);
    }
  }

  private async failPayment(orderGroupId: string) {
    await this.prisma.$transaction(async (tx) => {
      const updated = await tx.orderGroup.updateMany({
        where: { id: orderGroupId, paymentStatus: 'PENDING' },
        data: { paymentStatus: 'FAILED' },
      });
      if (updated.count === 0) return;
      await tx.order.updateMany({
        where: { orderGroupId, status: 'PENDING' },
        data: { status: 'CANCELLED' },
      });
    });
  }

  private getYooKassaAuthorization(credentials: {
    shopId: string;
    secretKey: string;
  }) {
    const token = Buffer.from(
      `${credentials.shopId}:${credentials.secretKey}`,
    ).toString('base64');
    return `Basic ${token}`;
  }

  listForUser(userId: string) {
    return this.prisma.orderGroup.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
      select: {
        id: true,
        createdAt: true,
        customerName: true,
        phone: true,
        street: true,
        house: true,
        apartment: true,
        entrance: true,
        itemsTotal: true,
        deliveryFee: true,
        totalPrice: true,
        deliveryMinMinutes: true,
        deliveryMaxMinutes: true,
        paymentMethod: true,
        paymentStatus: true,
        orders: {
          orderBy: { createdAt: 'asc' },
          select: {
            id: true,
            totalPrice: true,
            status: true,
            restaurant: { select: { id: true, name: true } },
            items: {
              orderBy: { id: 'asc' },
              select: {
                id: true,
                itemName: true,
                variantName: true,
                quantity: true,
                price: true,
              },
            },
          },
        },
      },
    });
  }

  async get(id: string) {
    const group = await this.prisma.orderGroup.findUnique({
      where: { id },
      include: {
        orders: {
          include: {
            restaurant: { select: { id: true, name: true } },
            items: true,
          },
        },
      },
    });
    if (!group) throw new NotFoundException('Заказ не найден');
    return group;
  }

  private async priceItems(items: OrderLineDto[]): Promise<PricedLine[]> {
    if (!items?.length || items.length > 100)
      throw new BadRequestException(
        'Корзина пуста или содержит слишком много позиций',
      );
    const quantities = new Map<string, number>();
    for (const line of items) {
      if (
        !line.variantId ||
        !Number.isInteger(line.quantity) ||
        line.quantity < 1 ||
        line.quantity > 50
      ) {
        throw new BadRequestException('Проверьте товары и их количество');
      }
      quantities.set(
        line.variantId,
        (quantities.get(line.variantId) ?? 0) + line.quantity,
      );
    }
    const variants = await this.prisma.menuItemVariant.findMany({
      where: {
        id: { in: [...quantities.keys()] },
        menuItem: { isActive: true },
      },
      include: orderInclude,
    });
    if (variants.length !== quantities.size)
      throw new BadRequestException('Некоторые блюда больше недоступны');
    const lines = variants.map((variant) => {
      const restaurant = variant.menuItem.category.menu.restaurant;
      if (restaurant.status !== 'OPEN')
        throw new BadRequestException(
          `Ресторан «${restaurant.name}» сейчас не принимает заказы`,
        );
      return {
        variantId: variant.id,
        quantity: quantities.get(variant.id)!,
        price: variant.price,
        name: variant.menuItem.name,
        variantName: variant.name,
        restaurantId: restaurant.id,
        restaurantName: restaurant.name,
        deliveryMinMinutes: restaurant.deliveryMinMinutes,
        deliveryMaxMinutes: restaurant.deliveryMaxMinutes,
      };
    });
    return lines;
  }

  private groupLines(lines: PricedLine[]) {
    const groups = new Map<
      string,
      {
        restaurantId: string;
        restaurantName: string;
        deliveryMinMinutes: number;
        deliveryMaxMinutes: number;
        items: PricedLine[];
      }
    >();
    for (const line of lines) {
      const group = groups.get(line.restaurantId) ?? {
        restaurantId: line.restaurantId,
        restaurantName: line.restaurantName,
        deliveryMinMinutes: line.deliveryMinMinutes,
        deliveryMaxMinutes: line.deliveryMaxMinutes,
        items: [],
      };
      group.items.push(line);
      groups.set(line.restaurantId, group);
    }
    return [...groups.values()];
  }
}

type YooKassaPayment = {
  id: string;
  status: 'pending' | 'waiting_for_capture' | 'succeeded' | 'canceled';
  paid: boolean;
  amount: { value: string; currency: string };
  confirmation?: { confirmation_url?: string };
  metadata?: { orderGroupId?: string };
};
