import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import {
  CourierApplicationStatus,
  CourierOfferStatus,
  DeliveryStatus,
  KitchenIssueResolution,
  KitchenIssueStatus,
  OrderStatus,
  RestaurantStaffRole,
  RestaurantStatus,
} from '@prisma/client';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import {
  RestaurantHoursEntryDto,
  UpdateCourierAvailabilityDto,
  UpdateCourierLocationDto,
  ReviewCourierApplicationDto,
  ReportKitchenIssueDto,
  ResolveKitchenIssueDto,
  SubmitCourierApplicationDto,
  UpdateRestaurantMenuItemDto,
} from './operations.dto';

const courierOfferTimeoutMs = 30_000;
const declinedOfferCooldownMs = 30_000;
const courierLocationFreshMs = 90_000;
const activeDeliveryStatuses: DeliveryStatus[] = [
  DeliveryStatus.ASSIGNED,
  DeliveryStatus.ACCEPTED,
  DeliveryStatus.PICKED_UP,
];

function distanceInMeters(
  latitudeA: number,
  longitudeA: number,
  latitudeB: number,
  longitudeB: number,
) {
  const radians = (degrees: number) => (degrees * Math.PI) / 180;
  const radius = 6_371_000;
  const latitudeDelta = radians(latitudeB - latitudeA);
  const longitudeDelta = radians(longitudeB - longitudeA);
  const haversine =
    Math.sin(latitudeDelta / 2) ** 2 +
    Math.cos(radians(latitudeA)) *
      Math.cos(radians(latitudeB)) *
      Math.sin(longitudeDelta / 2) ** 2;
  return (
    radius * 2 * Math.atan2(Math.sqrt(haversine), Math.sqrt(1 - haversine))
  );
}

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

  async updateRestaurantLocation(
    restaurantId: string,
    latitude: number,
    longitude: number,
  ) {
    const updated = await this.prisma.restaurant.updateMany({
      where: { id: restaurantId },
      data: { latitude, longitude },
    });
    if (!updated.count) throw new NotFoundException('Ресторан не найден');
    await this.dispatchReadyDeliveries();
    return { id: restaurantId, latitude, longitude };
  }

  async updateCourierAvailability(
    userId: string,
    input: UpdateCourierAvailabilityDto,
  ) {
    const courier = await this.prisma.courier.findFirst({
      where: { userId, isActive: true },
      select: { id: true },
    });
    if (!courier) throw new NotFoundException('Курьерский аккаунт не найден');
    if (!input.isOnline) {
      const activeDeliveries = await this.prisma.delivery.count({
        where: {
          courierId: courier.id,
          status: { in: [DeliveryStatus.ACCEPTED, DeliveryStatus.PICKED_UP] },
        },
      });
      if (activeDeliveries)
        throw new ConflictException(
          'Завершите текущую доставку перед окончанием смены',
        );
    }
    const pendingOffers = input.isOnline
      ? []
      : await this.prisma.courierOffer.findMany({
          where: { courierId: courier.id, status: CourierOfferStatus.PENDING },
          select: { id: true, deliveryId: true },
        });
    await this.prisma.courier.update({
      where: { id: courier.id },
      data: {
        isOnline: input.isOnline,
        latitude: input.isOnline ? input.latitude : null,
        longitude: input.isOnline ? input.longitude : null,
        locationUpdatedAt: input.isOnline ? new Date() : null,
      },
    });
    if (pendingOffers.length) {
      await this.prisma.$transaction(async (tx) => {
        await tx.courierOffer.updateMany({
          where: {
            id: { in: pendingOffers.map(({ id }) => id) },
            status: CourierOfferStatus.PENDING,
          },
          data: {
            status: CourierOfferStatus.EXPIRED,
            respondedAt: new Date(),
          },
        });
        await tx.delivery.updateMany({
          where: {
            id: { in: pendingOffers.map(({ deliveryId }) => deliveryId) },
            courierId: courier.id,
            status: DeliveryStatus.ASSIGNED,
          },
          data: {
            courierId: null,
            status: DeliveryStatus.UNASSIGNED,
            assignedAt: null,
          },
        });
      });
    }
    await this.dispatchReadyDeliveries();
    return { isOnline: input.isOnline };
  }

  async getCourierStatus(userId: string) {
    const courier = await this.prisma.courier.findFirst({
      where: { userId, isActive: true },
      select: { isOnline: true, locationUpdatedAt: true },
    });
    if (!courier) throw new NotFoundException('Курьерский аккаунт не найден');
    return {
      isOnline:
        courier.isOnline &&
        Boolean(
          courier.locationUpdatedAt &&
          courier.locationUpdatedAt.getTime() >
            Date.now() - courierLocationFreshMs,
        ),
    };
  }

  async updateCourierLocation(userId: string, input: UpdateCourierLocationDto) {
    const courier = await this.prisma.courier.findFirst({
      where: { userId, isActive: true, isOnline: true },
      select: { id: true },
    });
    if (!courier) throw new NotFoundException('Курьер не в сети');
    await this.prisma.courier.update({
      where: { id: courier.id },
      data: {
        latitude: input.latitude,
        longitude: input.longitude,
        locationUpdatedAt: new Date(),
      },
    });
    await this.dispatchReadyDeliveries();
    return { updated: true };
  }

  private async dispatchReadyDeliveries() {
    const expiredBefore = new Date(Date.now() - courierOfferTimeoutMs);
    const staleOffers = await this.prisma.courierOffer.findMany({
      where: {
        status: CourierOfferStatus.PENDING,
        offeredAt: { lte: expiredBefore },
      },
      select: { id: true, deliveryId: true, courierId: true },
    });
    for (const offer of staleOffers) {
      await this.prisma.$transaction(async (tx) => {
        const expired = await tx.courierOffer.updateMany({
          where: { id: offer.id, status: CourierOfferStatus.PENDING },
          data: { status: CourierOfferStatus.EXPIRED, respondedAt: new Date() },
        });
        if (!expired.count) return;
        await tx.delivery.updateMany({
          where: {
            id: offer.deliveryId,
            courierId: offer.courierId,
            status: DeliveryStatus.ASSIGNED,
          },
          data: {
            courierId: null,
            status: DeliveryStatus.UNASSIGNED,
            assignedAt: null,
          },
        });
      });
    }

    const deliveries = await this.prisma.delivery.findMany({
      where: {
        status: DeliveryStatus.UNASSIGNED,
        courierId: null,
        order: { status: OrderStatus.READY },
      },
      orderBy: { createdAt: 'asc' },
      take: 50,
      select: {
        id: true,
        order: {
          select: {
            restaurant: { select: { latitude: true, longitude: true } },
          },
        },
        offers: {
          select: { courierId: true, status: true, respondedAt: true },
        },
      },
    });
    for (const delivery of deliveries) {
      const { latitude, longitude } = delivery.order.restaurant;
      if (latitude === null || longitude === null) continue;
      const declinedOfferCutoff = new Date(
        Date.now() - declinedOfferCooldownMs,
      );
      const excludedCourierIds = delivery.offers
        .filter(
          ({ status, respondedAt }) =>
            status === CourierOfferStatus.DECLINED &&
            respondedAt !== null &&
            respondedAt > declinedOfferCutoff,
        )
        .map(({ courierId }) => courierId);
      const couriers = await this.prisma.courier.findMany({
        where: {
          isActive: true,
          isOnline: true,
          latitude: { not: null },
          longitude: { not: null },
          locationUpdatedAt: {
            gte: new Date(Date.now() - courierLocationFreshMs),
          },
          ...(excludedCourierIds.length
            ? { id: { notIn: excludedCourierIds } }
            : {}),
          deliveries: { none: { status: { in: activeDeliveryStatuses } } },
        },
        select: { id: true, latitude: true, longitude: true },
      });
      const closest = couriers
        .flatMap((courier) => {
          if (courier.latitude === null || courier.longitude === null)
            return [];
          return [
            {
              id: courier.id,
              distance: distanceInMeters(
                latitude,
                longitude,
                courier.latitude,
                courier.longitude,
              ),
            },
          ];
        })
        .sort((a, b) => a.distance - b.distance)[0];
      if (!closest) continue;
      await this.prisma.$transaction(async (tx) => {
        const claimed = await tx.delivery.updateMany({
          where: {
            id: delivery.id,
            status: DeliveryStatus.UNASSIGNED,
            courierId: null,
          },
          data: {
            courierId: closest.id,
            status: DeliveryStatus.ASSIGNED,
            assignedAt: new Date(),
          },
        });
        if (!claimed.count) return;
        await tx.courierOffer.create({
          data: { deliveryId: delivery.id, courierId: closest.id },
        });
      });
    }
  }

  async getAdminDashboard() {
    await this.dispatchReadyDeliveries();
    const [restaurants, couriers, orders, courierApplications] =
      await Promise.all([
        this.prisma.restaurant.findMany({
          orderBy: { name: 'asc' },
          select: {
            id: true,
            name: true,
            status: true,
            latitude: true,
            longitude: true,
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
            isOnline: true,
            latitude: true,
            longitude: true,
            locationUpdatedAt: true,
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
        this.prisma.courierApplication.findMany({
          where: { status: CourierApplicationStatus.PENDING },
          orderBy: { createdAt: 'asc' },
          select: {
            id: true,
            fullName: true,
            phone: true,
            city: true,
            transport: true,
            experience: true,
            comment: true,
            createdAt: true,
            user: { select: { email: true } },
          },
        }),
      ]);
    return { restaurants, couriers, orders, courierApplications };
  }

  async getCourierApplication(userId: string) {
    const [application, courier] = await Promise.all([
      this.prisma.courierApplication.findUnique({
        where: { userId },
        select: {
          id: true,
          fullName: true,
          phone: true,
          city: true,
          transport: true,
          experience: true,
          comment: true,
          status: true,
          createdAt: true,
        },
      }),
      this.prisma.courier.findUnique({
        where: { userId },
        select: { isActive: true },
      }),
    ]);
    return { application, isCourier: courier?.isActive ?? false };
  }

  async submitCourierApplication(
    userId: string,
    input: SubmitCourierApplicationDto,
  ) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: { id: true },
    });
    if (!user) throw new NotFoundException('Аккаунт не найден');
    const activeCourier = await this.prisma.courier.findUnique({
      where: { userId },
      select: { isActive: true },
    });
    if (activeCourier?.isActive)
      throw new ConflictException('У вас уже есть доступ в кабинет курьера');

    const phone = this.normalizePhone(input.phone);
    const existingPhoneUser = await this.prisma.user.findFirst({
      where: { phone, id: { not: userId } },
      select: { id: true },
    });
    if (existingPhoneUser)
      throw new ConflictException(
        'Этот номер телефона уже привязан к другому аккаунту',
      );

    const existing = await this.prisma.courierApplication.findUnique({
      where: { userId },
      select: { id: true, status: true },
    });
    if (existing?.status === CourierApplicationStatus.PENDING)
      throw new ConflictException(
        'Ваша заявка уже отправлена и ожидает рассмотрения',
      );
    if (existing?.status === CourierApplicationStatus.APPROVED)
      throw new ConflictException('Ваша заявка уже одобрена');

    const applicationData = {
      fullName: input.fullName.trim(),
      phone,
      city: input.city.trim(),
      transport: input.transport,
      experience: input.experience?.trim() || null,
      comment: input.comment?.trim() || null,
    };

    return this.prisma.courierApplication.upsert({
      where: { userId },
      create: {
        userId,
        ...applicationData,
      },
      update: {
        ...applicationData,
        status: CourierApplicationStatus.PENDING,
        reviewedAt: null,
      },
      select: {
        id: true,
        fullName: true,
        phone: true,
        city: true,
        transport: true,
        experience: true,
        comment: true,
        status: true,
        createdAt: true,
      },
    });
  }

  async reviewCourierApplication(
    applicationId: string,
    input: ReviewCourierApplicationDto,
  ) {
    if (input.status === CourierApplicationStatus.PENDING)
      throw new BadRequestException('Выберите решение по заявке');
    return this.prisma.$transaction(async (tx) => {
      const application = await tx.courierApplication.findUnique({
        where: { id: applicationId },
        select: { id: true, userId: true, status: true },
      });
      if (!application)
        throw new NotFoundException('Заявка курьера не найдена');
      if (application.status !== CourierApplicationStatus.PENDING)
        throw new ConflictException('Заявка уже рассмотрена');

      if (input.status === CourierApplicationStatus.APPROVED) {
        await tx.courier.upsert({
          where: { userId: application.userId },
          create: { userId: application.userId },
          update: { isActive: true },
        });
      }
      return tx.courierApplication.update({
        where: { id: application.id },
        data: { status: input.status, reviewedAt: new Date() },
        select: { id: true, status: true, reviewedAt: true },
      });
    });
  }

  private normalizePhone(value: string) {
    const digits = value.replace(/\D/g, '');
    if (digits.length === 10) return `+7${digits}`;
    if (digits.length === 11 && digits.startsWith('8'))
      return `+7${digits.slice(1)}`;
    if (digits.length === 11 && digits.startsWith('7')) return `+${digits}`;
    throw new BadRequestException(
      'Введите корректный российский номер телефона',
    );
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
      isAdmin &&
      (status === OrderStatus.PREPARING || status === OrderStatus.READY)
    ) {
      throw new ForbiddenException(
        'Статус приготовления меняет кухня в кабинете повара',
      );
    }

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

    const result = await this.prisma.$transaction(async (tx) => {
      if (status === OrderStatus.PREPARING || status === OrderStatus.READY) {
        const openIssue = await tx.kitchenIssue.findUnique({
          where: { openOrderId: order.id },
          select: { id: true },
        });
        if (openIssue)
          throw new BadRequestException(
            'Сначала менеджер должен решить проблему кухни',
          );
      }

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
      if (status === OrderStatus.CANCELLED) {
        await tx.kitchenIssue.updateMany({
          where: { openOrderId: order.id, status: KitchenIssueStatus.OPEN },
          data: {
            openOrderId: null,
            status: KitchenIssueStatus.RESOLVED,
            resolution: KitchenIssueResolution.CANCEL,
            resolutionNote: 'Заказ отменён менеджером',
            resolvedById: isAdmin ? null : userId,
            resolvedAt: new Date(),
          },
        });
      }
      return { id: order.id, status };
    });
    if (status === OrderStatus.READY) await this.dispatchReadyDeliveries();
    return result;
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
      return role === undefined || role === RestaurantStaffRole.KITCHEN;
    if (current === OrderStatus.PREPARING && next === OrderStatus.READY)
      return role === undefined || role === RestaurantStaffRole.KITCHEN;
    if (current === OrderStatus.ACCEPTED && next === OrderStatus.CANCELLED)
      return role === undefined || role === RestaurantStaffRole.MANAGER;
    if (current === OrderStatus.PREPARING && next === OrderStatus.CANCELLED)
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

    const courierHasDelivery = await this.prisma.delivery.count({
      where: {
        courierId,
        status: { in: activeDeliveryStatuses },
        orderId: { not: orderId },
      },
    });
    if (courierHasDelivery)
      throw new ConflictException('У курьера уже есть активная доставка');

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

    return this.prisma.$transaction(async (tx) => {
      const delivery = await tx.delivery.upsert({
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
      await tx.courierOffer.updateMany({
        where: { deliveryId: delivery.id, status: CourierOfferStatus.PENDING },
        data: { status: CourierOfferStatus.EXPIRED, respondedAt: new Date() },
      });
      await tx.courierOffer.create({
        data: { deliveryId: delivery.id, courierId },
      });
      return delivery;
    });
  }

  async reportKitchenIssue(
    userId: string,
    orderId: string,
    body: ReportKitchenIssueDto,
  ) {
    const order = await this.prisma.order.findUnique({
      where: { id: orderId },
      select: { id: true, restaurantId: true, status: true },
    });
    if (!order) throw new NotFoundException('Заказ ресторана не найден');

    const role = await this.requireRestaurantStaff(userId, order.restaurantId);
    if (role !== RestaurantStaffRole.KITCHEN)
      throw new ForbiddenException('Сообщить о проблеме может только кухня');
    if (
      order.status !== OrderStatus.ACCEPTED &&
      order.status !== OrderStatus.PREPARING
    ) {
      throw new BadRequestException(
        'Сообщить о проблеме можно только по заказу, принятому рестораном',
      );
    }

    try {
      return await this.prisma.kitchenIssue.create({
        data: {
          orderId: order.id,
          openOrderId: order.id,
          reportedById: userId,
          reason: body.reason.trim(),
        },
        select: {
          id: true,
          orderId: true,
          reason: true,
          status: true,
          createdAt: true,
        },
      });
    } catch (error) {
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === 'P2002'
      ) {
        throw new ConflictException(
          'По этому заказу уже есть открытое сообщение для менеджера',
        );
      }
      throw error;
    }
  }

  async resolveKitchenIssue(
    userId: string,
    orderId: string,
    body: ResolveKitchenIssueDto,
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
    await this.requireRestaurantManager(userId, order.restaurantId);

    const issue = await this.prisma.kitchenIssue.findUnique({
      where: { openOrderId: order.id },
      select: { id: true, status: true },
    });
    if (!issue || issue.status !== KitchenIssueStatus.OPEN)
      throw new NotFoundException('Открытое сообщение кухни не найдено');

    if (body.decision === 'CANCEL') {
      if (
        order.status !== OrderStatus.ACCEPTED &&
        order.status !== OrderStatus.PREPARING
      ) {
        throw new BadRequestException(
          'Этот заказ уже нельзя отменить на текущем этапе',
        );
      }
      if (
        order.orderGroup?.paymentMethod === 'ONLINE' &&
        order.orderGroup.paymentStatus !== 'FAILED'
      ) {
        throw new BadRequestException(
          'Сначала оформите возврат онлайн-оплаты. Пока возврат не подтверждён, заказ нельзя отменить в системе.',
        );
      }
    }

    return this.prisma.$transaction(async (tx) => {
      if (body.decision === 'CANCEL') {
        const changedOrder = await tx.order.updateMany({
          where: { id: order.id, status: order.status },
          data: { status: OrderStatus.CANCELLED },
        });
        if (!changedOrder.count)
          throw new ConflictException(
            'Статус заказа изменился, обновите список',
          );
      }

      const now = new Date();
      const changedIssue = await tx.kitchenIssue.updateMany({
        where: { id: issue.id, status: KitchenIssueStatus.OPEN },
        data: {
          openOrderId: null,
          status: KitchenIssueStatus.RESOLVED,
          resolution:
            body.decision === 'CANCEL'
              ? KitchenIssueResolution.CANCEL
              : KitchenIssueResolution.CONTINUE,
          resolutionNote: body.note?.trim() || null,
          resolvedById: userId,
          resolvedAt: now,
        },
      });
      if (!changedIssue.count)
        throw new ConflictException('Сообщение кухни уже обработано');

      return {
        orderId: order.id,
        status:
          body.decision === 'CANCEL' ? OrderStatus.CANCELLED : order.status,
        resolution: body.decision,
      };
    });
  }

  async listRestaurantOrders(userId: string) {
    const memberships = await this.prisma.restaurantStaff.findMany({
      where: {
        userId,
        isActive: true,
        role: RestaurantStaffRole.MANAGER,
      },
      select: { restaurantId: true },
    });
    const restaurantIds = memberships.map(({ restaurantId }) => restaurantId);
    if (!restaurantIds.length) return [];
    return this.prisma.order.findMany({
      where: { restaurantId: { in: restaurantIds } },
      orderBy: { createdAt: 'desc' },
      take: 100,
      select: {
        id: true,
        status: true,
        totalPrice: true,
        restaurant: { select: { id: true, name: true } },
        orderGroup: {
          select: {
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
            status: true,
            courier: {
              select: { user: { select: { name: true, email: true } } },
            },
          },
        },
        kitchenIssues: {
          where: { status: KitchenIssueStatus.OPEN },
          orderBy: { createdAt: 'desc' },
          take: 1,
          select: {
            id: true,
            reason: true,
            createdAt: true,
            reportedBy: { select: { name: true, email: true } },
          },
        },
      },
    });
  }

  async listRestaurantWorkspace(userId: string) {
    return this.prisma.restaurantStaff.findMany({
      where: {
        userId,
        isActive: true,
        role: RestaurantStaffRole.MANAGER,
      },
      orderBy: { restaurant: { name: 'asc' } },
      select: {
        role: true,
        restaurant: {
          select: {
            id: true,
            name: true,
            status: true,
            restaurantHours: {
              orderBy: { dayOfWeek: 'asc' },
              select: {
                id: true,
                dayOfWeek: true,
                openTime: true,
                closeTime: true,
              },
            },
          },
        },
      },
    });
  }

  async listKitchenWorkspace(userId: string) {
    return this.prisma.restaurantStaff.findMany({
      where: {
        userId,
        isActive: true,
        role: RestaurantStaffRole.KITCHEN,
      },
      orderBy: { restaurant: { name: 'asc' } },
      select: {
        role: true,
        restaurant: { select: { id: true, name: true } },
      },
    });
  }

  async listKitchenOrders(userId: string) {
    const memberships = await this.prisma.restaurantStaff.findMany({
      where: {
        userId,
        isActive: true,
        role: RestaurantStaffRole.KITCHEN,
      },
      select: { restaurantId: true },
    });
    const restaurantIds = memberships.map(({ restaurantId }) => restaurantId);
    if (!restaurantIds.length) return [];

    return this.prisma.order.findMany({
      where: {
        restaurantId: { in: restaurantIds },
        status: { in: [OrderStatus.ACCEPTED, OrderStatus.PREPARING] },
      },
      orderBy: { createdAt: 'asc' },
      take: 100,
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
        kitchenIssues: {
          where: { status: KitchenIssueStatus.OPEN },
          orderBy: { createdAt: 'desc' },
          take: 1,
          select: { id: true, reason: true, createdAt: true },
        },
      },
    });
  }

  async updateManagedRestaurantStatus(
    userId: string,
    restaurantId: string,
    status: RestaurantStatus,
  ) {
    await this.requireRestaurantManager(userId, restaurantId);
    return this.prisma.restaurant.update({
      where: { id: restaurantId },
      data: { status },
      select: { id: true, status: true },
    });
  }

  async updateManagedRestaurantHours(
    userId: string,
    restaurantId: string,
    hours: RestaurantHoursEntryDto[],
  ) {
    await this.requireRestaurantManager(userId, restaurantId);
    const dayNumbers = hours.map(({ dayOfWeek }) => dayOfWeek);
    if (new Set(dayNumbers).size !== dayNumbers.length)
      throw new BadRequestException('День недели не должен повторяться');

    await this.prisma.$transaction(async (tx) => {
      await tx.restaurantHours.deleteMany({ where: { restaurantId } });
      if (hours.length) {
        await tx.restaurantHours.createMany({
          data: hours.map((entry) => ({ restaurantId, ...entry })),
        });
      }
    });
    return this.prisma.restaurantHours.findMany({
      where: { restaurantId },
      orderBy: { dayOfWeek: 'asc' },
      select: { id: true, dayOfWeek: true, openTime: true, closeTime: true },
    });
  }

  async getManagedRestaurantMenu(userId: string, restaurantId: string) {
    await this.requireRestaurantStaff(userId, restaurantId);
    return this.prisma.menu.findMany({
      where: { restaurantId },
      orderBy: { name: 'asc' },
      select: {
        id: true,
        name: true,
        categories: {
          orderBy: { position: 'asc' },
          select: {
            id: true,
            name: true,
            position: true,
            items: {
              orderBy: { name: 'asc' },
              select: {
                id: true,
                name: true,
                description: true,
                image: true,
                isActive: true,
                tasteProfile: true,
                variants: {
                  orderBy: { price: 'asc' },
                  select: { id: true, name: true, price: true },
                },
              },
            },
          },
        },
      },
    });
  }

  async updateManagedRestaurantMenuItem(
    userId: string,
    restaurantId: string,
    itemId: string,
    body: UpdateRestaurantMenuItemDto,
  ) {
    await this.requireRestaurantManager(userId, restaurantId);
    const item = await this.prisma.menuItem.findFirst({
      where: {
        id: itemId,
        category: { menu: { restaurantId } },
      },
      select: { id: true, variants: { select: { id: true } } },
    });
    if (!item) throw new NotFoundException('Блюдо не найдено');

    const submittedVariantIds = body.variants.map(({ id }) => id);
    const existingVariantIds = new Set(item.variants.map(({ id }) => id));
    if (
      new Set(submittedVariantIds).size !== submittedVariantIds.length ||
      submittedVariantIds.length !== existingVariantIds.size ||
      submittedVariantIds.some((id) => !existingVariantIds.has(id))
    ) {
      throw new BadRequestException(
        'Состав вариантов блюда изменился. Обновите меню и попробуйте снова.',
      );
    }

    return this.prisma.$transaction(async (tx) => {
      await tx.menuItem.update({
        where: { id: item.id },
        data: {
          name: body.name.trim(),
          description: body.description?.trim() || null,
          isActive: body.isActive,
          tasteProfile: body.tasteProfile,
        },
      });
      for (const variant of body.variants) {
        await tx.menuItemVariant.update({
          where: { id: variant.id },
          data: { name: variant.name.trim(), price: variant.price },
        });
      }
      return tx.menuItem.findUniqueOrThrow({
        where: { id: item.id },
        select: {
          id: true,
          name: true,
          description: true,
          image: true,
          isActive: true,
          tasteProfile: true,
          variants: {
            orderBy: { price: 'asc' },
            select: { id: true, name: true, price: true },
          },
        },
      });
    });
  }

  private async requireRestaurantManager(userId: string, restaurantId: string) {
    const role = await this.requireRestaurantStaff(userId, restaurantId);
    if (role !== RestaurantStaffRole.MANAGER)
      throw new ForbiddenException(
        'Управлять рестораном может только менеджер',
      );
  }

  private async requireRestaurantStaff(userId: string, restaurantId: string) {
    const membership = await this.prisma.restaurantStaff.findUnique({
      where: { userId_restaurantId: { userId, restaurantId } },
      select: { isActive: true, role: true },
    });
    if (!membership?.isActive)
      throw new NotFoundException('Ресторан не найден');
    return membership.role;
  }

  async listCourierDeliveries(userId: string) {
    const courier = await this.prisma.courier.findFirst({
      where: { userId, isActive: true },
      select: { id: true },
    });
    if (!courier) throw new NotFoundException('Курьерский аккаунт не найден');
    await this.dispatchReadyDeliveries();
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

  async listCourierDeliveryHistory(userId: string) {
    const courier = await this.prisma.courier.findFirst({
      where: { userId, isActive: true },
      select: { id: true },
    });
    if (!courier) throw new NotFoundException('Курьерский аккаунт не найден');

    return this.prisma.delivery.findMany({
      where: {
        courierId: courier.id,
        status: { in: [DeliveryStatus.DELIVERED, DeliveryStatus.CANCELLED] },
      },
      orderBy: [{ deliveredAt: 'desc' }, { createdAt: 'desc' }],
      take: 100,
      select: {
        id: true,
        status: true,
        createdAt: true,
        deliveredAt: true,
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

    const result = await this.prisma.$transaction(async (tx) => {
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

      if (next === DeliveryStatus.ACCEPTED) {
        const accepted = await tx.courierOffer.updateMany({
          where: {
            deliveryId: delivery.id,
            courierId: courier.id,
            status: CourierOfferStatus.PENDING,
          },
          data: {
            status: CourierOfferStatus.ACCEPTED,
            respondedAt: new Date(),
          },
        });
        if (!accepted.count)
          throw new ConflictException('Предложение уже недействительно');
      }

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
    if (next === DeliveryStatus.DELIVERED) await this.dispatchReadyDeliveries();
    return result;
  }

  async declineDelivery(deliveryId: string, userId: string) {
    const courier = await this.prisma.courier.findFirst({
      where: { userId, isActive: true },
      select: { id: true },
    });
    if (!courier) throw new NotFoundException('Курьерский аккаунт не найден');
    await this.prisma.$transaction(async (tx) => {
      const offer = await tx.courierOffer.findFirst({
        where: {
          deliveryId,
          courierId: courier.id,
          status: CourierOfferStatus.PENDING,
        },
        select: { id: true },
      });
      if (!offer)
        throw new NotFoundException(
          'Предложение заказа не найдено или завершено',
        );
      await tx.courierOffer.update({
        where: { id: offer.id },
        data: { status: CourierOfferStatus.DECLINED, respondedAt: new Date() },
      });
      const released = await tx.delivery.updateMany({
        where: {
          id: deliveryId,
          courierId: courier.id,
          status: DeliveryStatus.ASSIGNED,
        },
        data: {
          courierId: null,
          status: DeliveryStatus.UNASSIGNED,
          assignedAt: null,
        },
      });
      if (!released.count) throw new ConflictException('Заказ уже принят');
    });
    await this.dispatchReadyDeliveries();
    return { success: true };
  }
}
