import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { DeliveryStatus } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';

type DeliveryAccess = {
  id: string;
  status: DeliveryStatus;
  courier: { userId: string } | null;
  order: { orderGroup: { userId: string | null } | null };
};

const writableStatuses: DeliveryStatus[] = [
  DeliveryStatus.ASSIGNED,
  DeliveryStatus.ACCEPTED,
  DeliveryStatus.PICKED_UP,
];

@Injectable()
export class ChatService {
  constructor(private readonly prisma: PrismaService) {}

  private async getDelivery(deliveryId: string) {
    const delivery = await this.prisma.delivery.findUnique({
      where: { id: deliveryId },
      select: {
        id: true,
        status: true,
        courier: { select: { userId: true } },
        order: {
          select: { orderGroup: { select: { userId: true } } },
        },
      },
    });
    if (!delivery) throw new NotFoundException('Доставка не найдена');
    return delivery;
  }

  private assertParticipant(delivery: DeliveryAccess, userId: string) {
    const customerId = delivery.order.orderGroup?.userId;
    const courierUserId = delivery.courier?.userId;
    if (customerId !== userId && courierUserId !== userId) {
      throw new ForbiddenException('У вас нет доступа к чату этой доставки');
    }
  }

  async getMessages(deliveryId: string, userId: string) {
    const delivery = await this.getDelivery(deliveryId);
    this.assertParticipant(delivery, userId);

    const messages = await this.prisma.chatMessage.findMany({
      where: { deliveryId },
      orderBy: [{ createdAt: 'desc' }, { id: 'desc' }],
      take: 100,
      select: {
        id: true,
        deliveryId: true,
        senderId: true,
        text: true,
        createdAt: true,
        readAt: true,
        sender: {
          select: {
            name: true,
            courierApplication: { select: { fullName: true } },
          },
        },
      },
    });
    return messages.reverse().map(({ sender, ...message }) => ({
      ...message,
      sender: {
        name: sender.courierApplication?.fullName ?? sender.name,
      },
    }));
  }

  async sendMessage(deliveryId: string, userId: string, text: string) {
    const normalizedText = text.trim();
    if (!normalizedText) {
      throw new BadRequestException('Введите сообщение');
    }
    if (normalizedText.length > 2000) {
      throw new BadRequestException('Сообщение слишком длинное');
    }

    return this.prisma.$transaction(async (tx) => {
      const lockedDelivery = await tx.$queryRaw<Array<{ id: string }>>`
        SELECT "id" FROM "Delivery" WHERE "id" = ${deliveryId} FOR UPDATE
      `;
      if (!lockedDelivery.length) {
        throw new NotFoundException('Доставка не найдена');
      }
      const delivery = await tx.delivery.findUnique({
        where: { id: deliveryId },
        select: {
          id: true,
          status: true,
          courier: { select: { userId: true } },
          order: {
            select: { orderGroup: { select: { userId: true } } },
          },
        },
      });
      if (!delivery) throw new NotFoundException('Доставка не найдена');
      this.assertParticipant(delivery, userId);
      if (!writableStatuses.includes(delivery.status)) {
        throw new ConflictException(
          'Чат закрыт: доставка завершена или отменена',
        );
      }

      const message = await tx.chatMessage.create({
        data: { deliveryId, senderId: userId, text: normalizedText },
        select: {
          id: true,
          deliveryId: true,
          senderId: true,
          text: true,
          createdAt: true,
          readAt: true,
          sender: {
            select: {
              name: true,
              courierApplication: { select: { fullName: true } },
            },
          },
        },
      });
      return {
        ...message,
        sender: {
          name:
            message.sender.courierApplication?.fullName ?? message.sender.name,
        },
      };
    });
  }

  async markRead(deliveryId: string, userId: string) {
    const delivery = await this.getDelivery(deliveryId);
    this.assertParticipant(delivery, userId);
    const readAt = new Date();

    await this.prisma.chatMessage.updateMany({
      where: {
        deliveryId,
        senderId: { not: userId },
        readAt: null,
      },
      data: { readAt },
    });
    return { success: true, readAt };
  }

  async assertCanJoin(deliveryId: string, userId: string) {
    const delivery = await this.getDelivery(deliveryId);
    this.assertParticipant(delivery, userId);
    return delivery.status;
  }
}
