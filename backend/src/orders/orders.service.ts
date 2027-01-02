import { createHash, randomBytes, timingSafeEqual } from 'node:crypto';
import {
  BadGatewayException,
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import { DeliveryStatus, OrderStatus, Prisma } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import {
  CreateOrderDto,
  OrderLineDto,
  SubmitOrderReviewDto,
} from './dto/order.dto';

const FIRST_ORDER_PROMO_CODE = 'ORDER5';
const FIRST_ORDER_PROMO_PERCENT = 5;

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
  removedIngredients: string[];
  catalogVersion: number;
  restaurantId: string;
  restaurantName: string;
  deliveryMinMinutes: number;
  deliveryMaxMinutes: number;
};

type ExistingOrderGroup = {
  id: string;
  paymentMethod: 'CASH' | 'CARD_ON_DELIVERY' | 'ONLINE';
  paymentStatus: 'NOT_REQUIRED' | 'PENDING' | 'PAID' | 'FAILED';
  paymentConfirmationUrl: string | null;
};

type CreatedOrderGroup = Prisma.OrderGroupGetPayload<{
  include: {
    orders: {
      include: { restaurant: { select: { id: true; name: true } } };
    };
  };
}>;

@Injectable()
export class OrdersService {
  constructor(private readonly prisma: PrismaService) {}

  private get yooKassaCredentials() {
    const shopId = process.env.YOOKASSA_SHOP_ID;
    const secretKey = process.env.YOOKASSA_SECRET_KEY;
    return shopId && secretKey ? { shopId, secretKey } : null;
  }

  private async idempotentResponse(
    existing: ExistingOrderGroup,
    userId?: string,
  ) {
    if (!userId && existing.paymentMethod === 'ONLINE') {
      const paymentStatusToken = randomBytes(32).toString('hex');
      await this.prisma.orderGroup.update({
        where: { id: existing.id },
        data: {
          paymentStatusTokenHash: createHash('sha256')
            .update(paymentStatusToken)
            .digest('hex'),
        },
      });
      const order = await this.get(existing.id);
      return {
        id: order.id,
        paymentStatus: order.paymentStatus,
        paymentConfirmationUrl: order.paymentConfirmationUrl,
        paymentStatusToken,
      };
    }
    return {
      id: existing.id,
      paymentStatus: existing.paymentStatus,
      paymentConfirmationUrl: existing.paymentConfirmationUrl,
    };
  }

  private normalizePromoPhone(phone?: string) {
    const digits = phone?.replace(/\D/g, '') ?? '';
    if (digits.length === 10) return `+7${digits}`;
    if (digits.length === 11 && digits.startsWith('8')) {
      return `+7${digits.slice(1)}`;
    }
    if (digits.length === 11 && digits.startsWith('7')) return `+${digits}`;
    return null;
  }

  private async getPromoDiscount(
    promoCode: string | undefined,
    itemsTotal: number,
    userId: string | undefined,
    phone: string | undefined,
    database: Prisma.TransactionClient | PrismaService,
  ) {
    const normalizedCode = promoCode?.trim().toUpperCase();
    if (!normalizedCode) return { promoCode: null, discountAmount: 0 };
    if (normalizedCode !== FIRST_ORDER_PROMO_CODE) {
      throw new BadRequestException('Такого промокода нет');
    }
    if (!userId) {
      throw new UnauthorizedException(
        'Войдите в аккаунт, чтобы использовать промокод',
      );
    }

    const normalizedPhone = this.normalizePromoPhone(phone);
    const previousPhoneGroups = normalizedPhone
      ? await database.$queryRaw<Array<{ id: string }>>(Prisma.sql`
          SELECT "id"
          FROM "OrderGroup"
          WHERE RIGHT(
            regexp_replace("phone", '[^0-9]', '', 'g'),
            10
          ) = ${normalizedPhone.slice(-10)}
        `)
      : [];
    const previousGroups = await database.orderGroup.findMany({
      where: {
        OR: [
          { userId },
          { id: { in: previousPhoneGroups.map(({ id }) => id) } },
        ],
      },
      select: {
        paymentStatus: true,
        orders: { select: { status: true } },
      },
    });
    const hasUsedOrPendingFirstOrder = previousGroups.some(
      ({ paymentStatus, orders }) =>
        paymentStatus !== 'FAILED' &&
        orders.some(({ status }) => status !== OrderStatus.CANCELLED),
    );
    if (hasUsedOrPendingFirstOrder) {
      throw new BadRequestException(
        'Промокод действует только на первый заказ',
      );
    }

    return {
      promoCode: normalizedCode,
      discountAmount: Math.round(
        (itemsTotal * FIRST_ORDER_PROMO_PERCENT) / 100,
      ),
    };
  }

  async quote(
    items: OrderLineDto[],
    tx?: Prisma.TransactionClient,
    userId?: string,
    promoCode?: string,
    phone?: string,
  ) {
    const database = tx ?? this.prisma;
    const lines = await this.priceItems(items, database);
    const grouped = this.groupLines(lines);
    const itemsTotal = lines.reduce(
      (sum, line) => sum + line.price * line.quantity,
      0,
    );
    const deliveryFee = itemsTotal >= 1500 ? 0 : itemsTotal > 1000 ? 130 : 199;
    const promo = await this.getPromoDiscount(
      promoCode,
      itemsTotal,
      userId,
      phone,
      database,
    );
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
      promoCode: promo.promoCode,
      discountAmount: promo.discountAmount,
      total: itemsTotal - promo.discountAmount + deliveryFee,
      deliveryMinMinutes: minMinutes,
      deliveryMaxMinutes: maxMinutes,
      onlinePaymentEnabled: Boolean(this.yooKassaCredentials),
    };
  }

  async create(body: CreateOrderDto, userId?: string) {
    if ((body.latitude === undefined) !== (body.longitude === undefined)) {
      throw new BadRequestException(
        'Координаты адреса должны быть переданы вместе',
      );
    }
    if (body.paymentMethod === 'ONLINE' && !this.yooKassaCredentials) {
      throw new BadRequestException('Онлайн-оплата пока не настроена');
    }
    const key = body.idempotencyKey;
    const existing = await this.prisma.orderGroup.findUnique({
      where: { idempotencyKey: key },
    });
    if (existing) return this.idempotentResponse(existing, userId);

    const paymentStatusToken =
      body.paymentMethod === 'ONLINE' && !userId
        ? randomBytes(32).toString('hex')
        : undefined;
    let created: CreatedOrderGroup;
    try {
      created = await this.prisma.$transaction(async (tx) => {
        if (body.promoCode && userId) {
          await tx.$queryRaw(Prisma.sql`
            SELECT "id" FROM "User" WHERE "id" = ${userId} FOR UPDATE
          `);
        }
        const variantIds = [
          ...new Set(body.items.map(({ variantId }) => variantId)),
        ];
        if (variantIds.length) {
          await tx.$queryRaw(Prisma.sql`
          SELECT mi."id"
          FROM "MenuItem" mi
          JOIN "MenuItemVariant" v ON v."menuItemId" = mi."id"
          WHERE v."id" IN (${Prisma.join(variantIds)})
          FOR SHARE OF mi
        `);
        }
        const quote = await this.quote(
          body.items,
          tx,
          userId,
          body.promoCode,
          body.phone,
        );
        const items = quote.restaurants;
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
            promoCode: quote.promoCode,
            discountAmount: quote.discountAmount,
            totalPrice: quote.total,
            deliveryMinMinutes: quote.deliveryMinMinutes,
            deliveryMaxMinutes: quote.deliveryMaxMinutes,
            paymentMethod: body.paymentMethod,
            paymentStatus:
              body.paymentMethod === 'ONLINE' ? 'PENDING' : 'NOT_REQUIRED',
            paymentStatusTokenHash: paymentStatusToken
              ? createHash('sha256').update(paymentStatusToken).digest('hex')
              : null,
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
                    catalogVersion: line.catalogVersion,
                    removedIngredients: {
                      create: line.removedIngredients.map((name, position) => ({
                        name,
                        position,
                      })),
                    },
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
    } catch (error) {
      if (
        !(error instanceof Prisma.PrismaClientKnownRequestError) ||
        error.code !== 'P2002'
      ) {
        throw error;
      }
      const concurrentOrder = await this.prisma.orderGroup.findUnique({
        where: { idempotencyKey: key },
      });
      if (!concurrentOrder) throw error;
      return this.idempotentResponse(concurrentOrder, userId);
    }
    if (body.paymentMethod !== 'ONLINE') {
      return {
        id: created.id,
        paymentStatus: created.paymentStatus,
        paymentConfirmationUrl: created.paymentConfirmationUrl,
      };
    }

    const order = await this.createYooKassaPayment(created.id);
    return {
      id: order.id,
      paymentStatus: order.paymentStatus,
      paymentConfirmationUrl: order.paymentConfirmationUrl,
      ...(paymentStatusToken ? { paymentStatusToken } : {}),
    };
  }

  async getPaymentStatus(id: string, userId?: string, accessToken?: string) {
    const group = await this.prisma.orderGroup.findUnique({ where: { id } });
    if (!group) throw new NotFoundException('Заказ не найден');

    const ownsOrder = Boolean(userId && group.userId === userId);
    const tokenHash = accessToken
      ? createHash('sha256').update(accessToken).digest('hex')
      : '';
    const ownsGuestOrder = Boolean(
      group.paymentStatusTokenHash &&
      tokenHash &&
      timingSafeEqual(
        Buffer.from(group.paymentStatusTokenHash),
        Buffer.from(tokenHash),
      ),
    );
    if (!ownsOrder && !ownsGuestOrder)
      throw new NotFoundException('Заказ не найден');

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

  async listForUser(userId: string) {
    const groups = await this.prisma.orderGroup.findMany({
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
        latitude: true,
        longitude: true,
        itemsTotal: true,
        deliveryFee: true,
        promoCode: true,
        discountAmount: true,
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
            restaurant: {
              select: { id: true, name: true, latitude: true, longitude: true },
            },
            review: {
              select: { id: true, rating: true, text: true, createdAt: true },
            },
            delivery: {
              select: {
                id: true,
                status: true,
                pickedUpAt: true,
                deliveredAt: true,
                courier: {
                  select: {
                    id: true,
                    rating: true,
                    ratingCount: true,
                    latitude: true,
                    longitude: true,
                    locationUpdatedAt: true,
                    user: {
                      select: {
                        name: true,
                        avatarUrl: true,
                        courierApplication: {
                          select: {
                            fullName: true,
                            phone: true,
                            transport: true,
                          },
                        },
                      },
                    },
                    reviews: {
                      where: { userId },
                      select: { id: true, rating: true, text: true },
                      take: 1,
                    },
                  },
                },
              },
            },
            items: {
              orderBy: { id: 'asc' },
              select: {
                id: true,
                variantId: true,
                itemName: true,
                variantName: true,
                quantity: true,
                price: true,
                removedIngredients: {
                  orderBy: { position: 'asc' },
                  select: { name: true },
                },
              },
            },
          },
        },
      },
    });

    return groups.map((group) => ({
      ...group,
      orders: group.orders.map((order) => {
        const delivery = order.delivery;
        if (!delivery) return { ...order, delivery: null };
        const locationIsFresh = Boolean(
          delivery.courier?.locationUpdatedAt &&
          Date.now() - delivery.courier.locationUpdatedAt.getTime() < 90_000,
        );
        const shareLiveLocation =
          locationIsFresh &&
          (delivery.status === DeliveryStatus.ACCEPTED ||
            delivery.status === DeliveryStatus.PICKED_UP);
        const showCourier =
          delivery.status === DeliveryStatus.ACCEPTED ||
          delivery.status === DeliveryStatus.PICKED_UP ||
          delivery.status === DeliveryStatus.DELIVERED;
        return {
          ...order,
          delivery: {
            id: delivery.id,
            status: delivery.status,
            pickedUpAt: delivery.pickedUpAt,
            deliveredAt: delivery.deliveredAt,
            courier:
              showCourier && delivery.courier
                ? {
                    id: delivery.courier.id,
                    transport:
                      delivery.courier.user.courierApplication?.transport ??
                      'FOOT',
                    name:
                      delivery.courier.user.courierApplication?.fullName ??
                      delivery.courier.user.name,
                    phone:
                      delivery.status === DeliveryStatus.DELIVERED
                        ? null
                        : (delivery.courier.user.courierApplication?.phone ??
                          null),
                    avatarUrl: delivery.courier.user.avatarUrl,
                    rating: delivery.courier.rating,
                    ratingCount: delivery.courier.ratingCount,
                    latitude: shareLiveLocation
                      ? delivery.courier.latitude
                      : null,
                    longitude: shareLiveLocation
                      ? delivery.courier.longitude
                      : null,
                    locationUpdatedAt: delivery.courier.locationUpdatedAt,
                    review: delivery.courier.reviews[0] ?? null,
                  }
                : null,
          },
        };
      }),
    }));
  }

  async listNotifications(userId: string) {
    return this.prisma.orderNotification.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
      take: 50,
      select: {
        id: true,
        orderGroupId: true,
        orderId: true,
        deliveryId: true,
        type: true,
        createdAt: true,
        readAt: true,
        order: {
          select: { restaurant: { select: { name: true } } },
        },
      },
    });
  }

  async markNotificationRead(userId: string, notificationId: string) {
    const result = await this.prisma.orderNotification.updateMany({
      where: { id: notificationId, userId, readAt: null },
      data: { readAt: new Date() },
    });
    if (result.count) return { success: true };
    const owned = await this.prisma.orderNotification.findFirst({
      where: { id: notificationId, userId },
      select: { id: true },
    });
    if (!owned) throw new NotFoundException('Уведомление не найдено');
    return { success: true };
  }

  async markAllNotificationsRead(userId: string) {
    await this.prisma.orderNotification.updateMany({
      where: { userId, readAt: null },
      data: { readAt: new Date() },
    });
    return { success: true };
  }

  async repeatOrder(userId: string, orderGroupId: string) {
    const group = await this.prisma.orderGroup.findFirst({
      where: { id: orderGroupId, userId },
      select: {
        orders: {
          select: {
            items: {
              select: {
                variantId: true,
                quantity: true,
                itemName: true,
                catalogVersion: true,
                removedIngredients: {
                  orderBy: { position: 'asc' },
                  select: { name: true },
                },
              },
            },
          },
        },
      },
    });
    if (!group) throw new NotFoundException('Заказ не найден');

    const repeatedItems = new Map<
      string,
      {
        variantId: string;
        quantity: number;
        itemName: string;
        catalogVersion: number;
        removedIngredients: string[];
      }
    >();
    for (const order of group.orders) {
      for (const item of order.items) {
        const removedIngredients = item.removedIngredients.map(
          ({ name }) => name,
        );
        const key = JSON.stringify([
          item.variantId,
          item.catalogVersion,
          removedIngredients,
        ]);
        const previous = repeatedItems.get(key);
        repeatedItems.set(key, {
          variantId: item.variantId,
          quantity: (previous?.quantity ?? 0) + item.quantity,
          itemName: item.itemName,
          catalogVersion: item.catalogVersion,
          removedIngredients,
        });
      }
    }
    const repeated = [...repeatedItems.values()];
    const variantIds = [...new Set(repeated.map(({ variantId }) => variantId))];
    const variants = await this.prisma.menuItemVariant.findMany({
      where: {
        id: { in: variantIds },
        menuItem: { isActive: true },
      },
      include: {
        menuItem: {
          select: {
            name: true,
            image: true,
            category: {
              select: {
                menu: { select: { restaurant: { select: { status: true } } } },
              },
            },
          },
        },
      },
    });
    const available = variants.filter(
      (variant) => variant.menuItem.category.menu.restaurant.status === 'OPEN',
    );
    const availableById = new Map(
      available.map((variant) => [variant.id, variant]),
    );
    return {
      items: repeated
        .filter(({ variantId }) => availableById.has(variantId))
        .map((item) => {
          const variant = availableById.get(item.variantId)!;
          return {
            variantId: variant.id,
            quantity: item.quantity,
            modifiers: [],
            removedIngredients: item.removedIngredients,
            catalogVersion: item.catalogVersion,
            price: variant.price,
            name: variant.menuItem.name,
            variantName: variant.name,
            image: variant.menuItem.image,
          };
        }),
      unavailable: repeated
        .filter(({ variantId }) => !availableById.has(variantId))
        .map(({ itemName }) => itemName),
    };
  }

  async submitRestaurantReview(
    userId: string,
    orderId: string,
    body: SubmitOrderReviewDto,
  ) {
    try {
      return await this.prisma.$transaction(async (tx) => {
        const order = await tx.order.findFirst({
          where: { id: orderId, orderGroup: { userId } },
          select: {
            id: true,
            restaurantId: true,
            status: true,
            restaurant: { select: { slug: true } },
          },
        });
        if (!order) throw new NotFoundException('Заказ не найден');
        if (order.status !== OrderStatus.COMPLETED)
          throw new BadRequestException(
            'Оценить можно только доставленный заказ',
          );
        await tx.$queryRaw(Prisma.sql`
          SELECT "id" FROM "Restaurant" WHERE "id" = ${order.restaurantId} FOR UPDATE
        `);
        const review = await tx.review.create({
          data: {
            orderId: order.id,
            restaurantId: order.restaurantId,
            userId,
            rating: body.rating,
            text: body.text?.trim() || null,
          },
          select: { id: true, rating: true, text: true, createdAt: true },
        });
        const aggregate = await tx.review.aggregate({
          where: { restaurantId: order.restaurantId },
          _avg: { rating: true },
          _count: { _all: true },
        });
        await tx.restaurant.update({
          where: { id: order.restaurantId },
          data: {
            rating: aggregate._avg.rating,
            ratingCount: aggregate._count._all,
          },
        });
        await tx.outboxEvent.create({
          data: {
            eventType: 'CATALOG_INVALIDATE',
            tags: ['restaurants', `restaurant:${order.restaurant.slug}`],
          },
        });
        return review;
      });
    } catch (error) {
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === 'P2002'
      ) {
        throw new ConflictException('Для этого заказа отзыв уже оставлен');
      }
      throw error;
    }
  }

  async submitCourierReview(
    userId: string,
    orderId: string,
    body: SubmitOrderReviewDto,
  ) {
    try {
      return await this.prisma.$transaction(async (tx) => {
        const delivery = await tx.delivery.findFirst({
          where: {
            orderId,
            status: DeliveryStatus.DELIVERED,
            order: { orderGroup: { userId } },
          },
          select: { id: true, courierId: true },
        });
        if (!delivery || !delivery.courierId)
          throw new BadRequestException(
            'Оценить курьера можно после завершённой доставки',
          );
        await tx.$queryRaw(Prisma.sql`
          SELECT "id" FROM "Courier" WHERE "id" = ${delivery.courierId} FOR UPDATE
        `);
        const review = await tx.courierReview.create({
          data: {
            deliveryId: delivery.id,
            courierId: delivery.courierId,
            userId,
            rating: body.rating,
            text: body.text?.trim() || null,
          },
          select: { id: true, rating: true, text: true, createdAt: true },
        });
        const aggregate = await tx.courierReview.aggregate({
          where: { courierId: delivery.courierId },
          _avg: { rating: true },
          _count: { _all: true },
        });
        await tx.courier.update({
          where: { id: delivery.courierId },
          data: {
            rating: aggregate._avg.rating,
            ratingCount: aggregate._count._all,
          },
        });
        return review;
      });
    } catch (error) {
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === 'P2002'
      ) {
        throw new ConflictException('Для этой доставки отзыв уже оставлен');
      }
      throw error;
    }
  }

  async get(id: string) {
    const group = await this.prisma.orderGroup.findUnique({
      where: { id },
      include: {
        orders: {
          include: {
            restaurant: { select: { id: true, name: true } },
            items: {
              include: {
                removedIngredients: {
                  orderBy: { position: 'asc' },
                },
              },
            },
          },
        },
      },
    });
    if (!group) throw new NotFoundException('Заказ не найден');
    return group;
  }

  private async priceItems(
    items: OrderLineDto[],
    prisma: Prisma.TransactionClient | PrismaService = this.prisma,
  ): Promise<PricedLine[]> {
    if (!items?.length || items.length > 100)
      throw new BadRequestException(
        'Корзина пуста или содержит слишком много позиций',
      );
    const quantities = new Map<string, number>();
    const lineKeys = new Map<string, OrderLineDto>();
    for (const line of items) {
      if (
        !line.variantId ||
        !Number.isInteger(line.quantity) ||
        line.quantity < 1 ||
        line.quantity > 50
      ) {
        throw new BadRequestException('Проверьте товары и их количество');
      }
      if (
        !Number.isInteger(line.catalogVersion) ||
        line.catalogVersion < 1 ||
        !Number.isInteger(line.priceSnapshot) ||
        line.priceSnapshot < 0 ||
        !Array.isArray(line.removedIngredients)
      ) {
        throw new BadRequestException('Проверьте состав блюда в корзине');
      }
      const normalizedRemovals = [
        ...new Set(
          line.removedIngredients.map((name) => name.trim()).filter(Boolean),
        ),
      ].sort();
      if (normalizedRemovals.length !== line.removedIngredients.length) {
        throw new BadRequestException(
          'Список удаляемых ингредиентов некорректен',
        );
      }
      const key = JSON.stringify([
        line.variantId,
        line.catalogVersion,
        normalizedRemovals,
      ]);
      quantities.set(key, (quantities.get(key) ?? 0) + line.quantity);
      lineKeys.set(key, { ...line, removedIngredients: normalizedRemovals });
    }
    const variantIds = [...new Set(items.map(({ variantId }) => variantId))];
    const variants = await prisma.menuItemVariant.findMany({
      where: {
        id: { in: variantIds },
        menuItem: { isActive: true },
      },
      include: {
        ...orderInclude,
        menuItem: {
          ...orderInclude.menuItem,
          include: {
            ...orderInclude.menuItem.include,
            ingredients: { orderBy: { position: 'asc' } },
          },
        },
      },
    });
    if (variants.length !== variantIds.length)
      throw new BadRequestException('Некоторые блюда больше недоступны');
    const variantById = new Map(
      variants.map((variant) => [variant.id, variant]),
    );
    const lines = [...lineKeys.entries()].map(([key, line]) => {
      const variant = variantById.get(line.variantId);
      if (!variant)
        throw new BadRequestException('Некоторые блюда больше недоступны');
      if (variant.price !== line.priceSnapshot) {
        throw new ConflictException({
          code: 'PRICE_CHANGED',
          message:
            'Цена блюда изменилась. Подтвердите новую цену, чтобы продолжить.',
          changes: [
            {
              variantId: variant.id,
              name: variant.menuItem.name,
              variantName: variant.name,
              quantity: line.quantity,
              previousPrice: line.priceSnapshot,
              currentPrice: variant.price,
              catalogVersion: variant.menuItem.catalogVersion,
            },
          ],
        });
      }
      if (variant.menuItem.catalogVersion !== line.catalogVersion) {
        throw new ConflictException({
          code: 'MENU_CHANGED',
          message:
            'Текущее меню ресторана изменилось. Проверьте еще раз блюдо.',
        });
      }
      const allowedRemovals = new Set(
        variant.menuItem.ingredients
          .filter(({ canRemove }) => canRemove)
          .map(({ name }) => name),
      );
      if (line.removedIngredients.some((name) => !allowedRemovals.has(name))) {
        throw new BadRequestException(
          'Состав блюда изменился. Проверьте выбранные ингредиенты',
        );
      }
      const restaurant = variant.menuItem.category.menu.restaurant;
      if (restaurant.status !== 'OPEN')
        throw new BadRequestException(
          `Ресторан «${restaurant.name}» сейчас не принимает заказы`,
        );
      return {
        variantId: variant.id,
        quantity: quantities.get(key)!,
        price: variant.price,
        name: variant.menuItem.name,
        variantName: variant.name,
        removedIngredients: line.removedIngredients,
        catalogVersion: variant.menuItem.catalogVersion,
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
