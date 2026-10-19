import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import {
  DeliveryStatus,
  OrderStatus,
  RestaurantStaffRole,
  RestaurantStatus,
} from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';

const activeOrderStatuses: OrderStatus[] = [
  OrderStatus.PENDING,
  OrderStatus.ACCEPTED,
  OrderStatus.PREPARING,
  OrderStatus.READY,
  OrderStatus.DELIVERING,
];

@Injectable()
export class OperationsService {
  constructor(private readonly prisma: PrismaService) {}

  async updateRestaurantStatus(restaurantId: string, status: RestaurantStatus) {
    const result = await this.prisma.restaurant.updateMany({
      where: { id: restaurantId },
      data: { status },
    });
    if (!result.count) throw new NotFoundException('Ресторан не найден');
    return { id: restaurantId, status };
  }

  async getAdminDashboard() {
    const [restaurants, couriers, orders] = await Promise.all([
      this.prisma.restaurant.findMany({
        orderBy: { name: 'asc' },
        select: {
          id: true,
          name: true,
          status: true,
          staff: {
            where: { isActive: true },
            select: {
              id: true,
              role: true,
              user: { select: { id: true, name: true, email: true } },
            },
          },
        },
      }),
      this.prisma.courier.findMany({
        where: { isActive: true },
        orderBy: { createdAt: 'desc' },
        select: {
          id: true,
          user: { select: { id: true, name: true, email: true } },
        },
      }),
      this.prisma.order.findMany({
        where: { status: { in: activeOrderStatuses } },
        orderBy: { createdAt: 'asc' },
        select: {
          id: true,
          status: true,
          totalPrice: true,
          restaurant: { select: { id: true, name: true } },
          orderGroup: {
            select: {
              id: true,
              createdAt: true,
              customerName: true,
              phone: true,
              street: true,
              house: true,
              apartment: true,
              entrance: true,
              comment: true,
              paymentMethod: true,
              paymentStatus: true,
              deliveryMinMinutes: true,
              deliveryMaxMinutes: true,
            },
          },
          items: {
            select: {
              id: true,
              itemName: true,
              variantName: true,
              quantity: true,
              price: true,
            },
          },
          delivery: {
            select: {
              id: true,
              status: true,
              courierId: true,
              courier: {
                select: { user: { select: { name: true, email: true } } },
              },
            },
          },
        },
      }),
    ]);
    return { restaurants, couriers, orders };
  }

  async assignRestaurantStaff(
    restaurantId: string,
    email: string,
    role: RestaurantStaffRole,
  ) {
    const [restaurant, user] = await Promise.all([
      this.prisma.restaurant.findUnique({
        where: { id: restaurantId },
        select: { id: true },
      }),
      this.prisma.user.findUnique({
        where: { email: email.trim().toLowerCase() },
        select: { id: true, emailVerified: true },
      }),
    ]);
    if (!restaurant) throw new NotFoundException('Ресторан не найден');
    if (!user || !user.emailVerified)
      throw new NotFoundException(
        'Подтверждённый аккаунт с таким email не найден',
      );

    return this.prisma.restaurantStaff.upsert({
      where: { userId_restaurantId: { userId: user.id, restaurantId } },
      create: { userId: user.id, restaurantId, role },
      update: { role, isActive: true },
      select: {
        id: true,
        role: true,
        user: { select: { name: true, email: true } },
        restaurant: { select: { id: true, name: true } },
      },
    });
  }

  async removeRestaurantStaff(restaurantId: string, staffId: string) {
    const result = await this.prisma.restaurantStaff.updateMany({
      where: { id: staffId, restaurantId, isActive: true },
      data: { isActive: false },
    });
    if (!result.count) throw new NotFoundException('Сотрудник не найден');
    return { success: true };
  }

  async registerCourier(email: string) {
    const user = await this.prisma.user.findUnique({
      where: { email: email.trim().toLowerCase() },
      select: { id: true, emailVerified: true },
    });
    if (!user || !user.emailVerified)
      throw new NotFoundException(
        'Подтверждённый аккаунт с таким email не найден',
      );
    return this.prisma.courier.upsert({
      where: { userId: user.id },
      create: { userId: user.id },
      update: { isActive: true },
      select: {
        id: true,
        user: { select: { name: true, email: true } },
      },
    });
  }

  async deactivateCourier(courierId: string) {
    const assignments = await this.prisma.delivery.count({
      where: {
        courierId,
        status: {
          in: [
            DeliveryStatus.ASSIGNED,
            DeliveryStatus.ACCEPTED,
            DeliveryStatus.PICKED_UP,
          ],
        },
      },
    });
    if (assignments)
      throw new ConflictException('Сначала переназначьте активные доставки');
    const result = await this.prisma.courier.updateMany({
      where: { id: courierId, isActive: true },
      data: { isActive: false },
    });
    if (!result.count) throw new NotFoundException('Курьер не найден');
    return { success: true };
  }

  async updateRestaurantOrderStatus(
    orderId: string,
    status: OrderStatus,
    userId: string,
    isAdmin = false,
  ) {
    const order = await this.prisma.order.findUnique({
      where: { id: orderId },
      select: {
        id: true,
        restaurantId: true,
        status: true,
        orderGroup: {
          select: { paymentMethod: true, paymentStatus: true },
        },
      },
    });
    if (!order) throw new NotFoundException('Заказ ресторана не найден');

    if (
      status === OrderStatus.ACCEPTED &&
      order.orderGroup?.paymentMethod === 'ONLINE' &&
      order.orderGroup.paymentStatus !== 'PAID'
    ) {
      throw new BadRequestException(
        'Ресторан может принять онлайн-заказ только после успешной оплаты',
      );
    }

    let staffRole: RestaurantStaffRole | undefined;
    if (!isAdmin) {
      const membership = await this.prisma.restaurantStaff.findUnique({
        where: {
          userId_restaurantId: { userId, restaurantId: order.restaurantId },
        },
        select: { role: true, isActive: true },
      });
      if (!membership?.isActive)
        throw new NotFoundException('Заказ ресторана не найден');
      staffRole = membership.role;
    }

    const canTransition = this.canRestaurantTransition(
      order.status,
      status,
      staffRole,
    );
    if (!canTransition)
      throw new BadRequestException('Недопустимый переход статуса заказа');

    if (
      status === OrderStatus.CANCELLED &&
      order.orderGroup?.paymentMethod === 'ONLINE' &&
      order.orderGroup.paymentStatus !== 'FAILED'
    ) {
      throw new BadRequestException(
        'Онлайн-заказ нельзя отменить до обработки оплаты или возврата',
      );
    }

    return this.prisma.$transaction(async (tx) => {
      const changed = await tx.order.updateMany({
        where: { id: order.id, status: order.status },
        data: { status },
      });
      if (!changed.count)
        throw new ConflictException('Статус уже изменился, обновите список');

      if (status === OrderStatus.READY) {
        await tx.delivery.upsert({
          where: { orderId: order.id },
          create: { orderId: order.id },
          update: {},
        });
      }
      return { id: order.id, status };
    });
  }

  private canRestaurantTransition(
    current: OrderStatus,
    next: OrderStatus,
    role?: RestaurantStaffRole,
  ) {
    if (current === OrderStatus.PENDING && next === OrderStatus.ACCEPTED)
      return role === undefined || role === RestaurantStaffRole.MANAGER;
    if (current === OrderStatus.PENDING && next === OrderStatus.CANCELLED)
      return role === undefined || role === RestaurantStaffRole.MANAGER;
    if (current === OrderStatus.ACCEPTED && next === OrderStatus.PREPARING)
      return true;
    if (current === OrderStatus.PREPARING && next === OrderStatus.READY)
      return true;
    if (current === OrderStatus.ACCEPTED && next === OrderStatus.CANCELLED)
      return role === undefined || role === RestaurantStaffRole.MANAGER;
    return false;
  }

  async assignCourier(orderId: string, courierId: string) {
    const [order, courier] = await Promise.all([
      this.prisma.order.findUnique({
        where: { id: orderId },
        select: { id: true, status: true },
      }),
      this.prisma.courier.findFirst({
        where: { id: courierId, isActive: true },
        select: { id: true },
      }),
    ]);
    if (!order) throw new NotFoundException('Заказ ресторана не найден');
    if (!courier) throw new NotFoundException('Активный курьер не найден');
    if (order.status !== OrderStatus.READY)
      throw new BadRequestException(
        'Назначить курьера можно после готовности заказа',
      );

    const existing = await this.prisma.delivery.findUnique({
      where: { orderId },
      select: { status: true },
    });
    if (
      existing &&
      existing.status !== DeliveryStatus.UNASSIGNED &&
      existing.status !== DeliveryStatus.ASSIGNED
    ) {
      throw new ConflictException('Курьер уже принял доставку');
    }

    return this.prisma.delivery.upsert({
      where: { orderId },
      create: {
        orderId,
        courierId,
        status: DeliveryStatus.ASSIGNED,
        assignedAt: new Date(),
      },
      update: {
        courierId,
        status: DeliveryStatus.ASSIGNED,
        assignedAt: new Date(),
      },
      select: { id: true, status: true, courierId: true },
    });
  }

  async listRestaurantOrders(userId: string) {
    const memberships = await this.prisma.restaurantStaff.findMany({
      where: { userId, isActive: true },
      select: { restaurantId: true },
    });
    const restaurantIds = memberships.map(({ restaurantId }) => restaurantId);
    if (!restaurantIds.length) return [];
    return this.prisma.order.findMany({
      where: {
        restaurantId: { in: restaurantIds },
        status: { in: activeOrderStatuses },
      },
      orderBy: { createdAt: 'asc' },
      select: {
        id: true,
        status: true,
        totalPrice: true,
        restaurant: { select: { id: true, name: true } },
        orderGroup: {
          select: {
            createdAt: true,
            customerName: true,
            comment: true,
            paymentMethod: true,
            paymentStatus: true,
            deliveryMinMinutes: true,
            deliveryMaxMinutes: true,
          },
        },
        items: {
          select: {
            id: true,
            itemName: true,
            variantName: true,
            quantity: true,
            price: true,
          },
        },
        delivery: {
          select: {
            status: true,
            courier: { select: { user: { select: { name: true } } } },
          },
        },
      },
    });
  }

  async listCourierDeliveries(userId: string) {
    const courier = await this.prisma.courier.findFirst({
      where: { userId, isActive: true },
      select: { id: true },
    });
    if (!courier) throw new NotFoundException('Курьерский аккаунт не найден');
    return this.prisma.delivery.findMany({
      where: {
        courierId: courier.id,
        status: {
          in: [
            DeliveryStatus.ASSIGNED,
            DeliveryStatus.ACCEPTED,
            DeliveryStatus.PICKED_UP,
          ],
        },
      },
      orderBy: { createdAt: 'asc' },
      select: {
        id: true,
        status: true,
        order: {
          select: {
            id: true,
            totalPrice: true,
            status: true,
            restaurant: { select: { name: true } },
            items: {
              select: {
                id: true,
                itemName: true,
                variantName: true,
                quantity: true,
                price: true,
              },
            },
            orderGroup: {
              select: {
                customerName: true,
                phone: true,
                street: true,
                house: true,
                apartment: true,
                entrance: true,
                comment: true,
              },
            },
          },
        },
      },
    });
  }

  async updateDeliveryStatus(
    deliveryId: string,
    next: DeliveryStatus,
    userId: string,
  ) {
    const courier = await this.prisma.courier.findFirst({
      where: { userId, isActive: true },
      select: { id: true },
    });
    if (!courier) throw new NotFoundException('Доставка не найдена');
    const delivery = await this.prisma.delivery.findFirst({
      where: { id: deliveryId, courierId: courier.id },
      select: { id: true, status: true, orderId: true },
    });
    if (!delivery) throw new NotFoundException('Доставка не найдена');

    const transitions: Partial<Record<DeliveryStatus, DeliveryStatus>> = {
      [DeliveryStatus.ASSIGNED]: DeliveryStatus.ACCEPTED,
      [DeliveryStatus.ACCEPTED]: DeliveryStatus.PICKED_UP,
      [DeliveryStatus.PICKED_UP]: DeliveryStatus.DELIVERED,
    };
    if (transitions[delivery.status] !== next)
      throw new BadRequestException('Недопустимый переход статуса доставки');

    return this.prisma.$transaction(async (tx) => {
      const timestamps = {
        ...(next === DeliveryStatus.PICKED_UP
          ? { pickedUpAt: new Date() }
          : {}),
        ...(next === DeliveryStatus.DELIVERED
          ? { deliveredAt: new Date() }
          : {}),
      };
      const changed = await tx.delivery.updateMany({
        where: {
          id: delivery.id,
          courierId: courier.id,
          status: delivery.status,
        },
        data: { status: next, ...timestamps },
      });
      if (!changed.count)
        throw new ConflictException('Статус уже изменился, обновите список');

      if (
        next === DeliveryStatus.PICKED_UP ||
        next === DeliveryStatus.DELIVERED
      ) {
        await tx.order.update({
          where: { id: delivery.orderId },
          data: {
            status:
              next === DeliveryStatus.PICKED_UP
                ? OrderStatus.DELIVERING
                : OrderStatus.COMPLETED,
          },
        });
      }
      return { id: delivery.id, status: next };
    });
  }
}
