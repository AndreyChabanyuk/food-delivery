import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  HttpException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import {
  SupportConversationOutcome,
  SupportConversationStatus,
  SupportStaffRole,
} from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class SupportService {
  constructor(private readonly prisma: PrismaService) {}

  private async staffAccess(userId: string, isAdmin: boolean) {
    const staff = await this.prisma.supportStaff.findUnique({
      where: { userId },
      select: { role: true, isActive: true },
    });
    if (!isAdmin && (!staff?.isActive || !staff)) {
      throw new ForbiddenException('Нет доступа к поддержке');
    }
    return { isAdmin, role: staff?.isActive ? staff.role : null };
  }

  async getMyConversation(customerId: string) {
    const conversation = await this.prisma.supportConversation.findFirst({
      where: { customerId },
      orderBy: { updatedAt: 'desc' },
      include: { assignedAgent: { select: { name: true } } },
    });
    if (!conversation) return null;
    const unreadCount = await this.prisma.supportMessage.count({
      where: {
        conversationId: conversation.id,
        senderId: { not: customerId },
        readAt: null,
      },
    });
    return { ...conversation, unreadCount };
  }

  async openConversation(customerId: string) {
    const current = await this.prisma.supportConversation.findFirst({
      where: { customerId, status: { not: SupportConversationStatus.CLOSED } },
      include: { assignedAgent: { select: { name: true } } },
    });
    if (current) return current;
    try {
      return await this.prisma.supportConversation.create({
        data: { customerId },
      });
    } catch (error) {
      // Concurrent opens are resolved by the partial unique index in PostgreSQL.
      const raced = await this.prisma.supportConversation.findFirst({
        where: {
          customerId,
          status: { not: SupportConversationStatus.CLOSED },
        },
        include: { assignedAgent: { select: { name: true } } },
      });
      if (raced) return raced;
      throw error;
    }
  }

  async getMessages(conversationId: string, userId: string, isAdmin: boolean) {
    const conversation = await this.getConversation(conversationId);
    if (conversation.customerId !== userId) {
      const access = await this.staffAccess(userId, isAdmin);
      if (
        !access.isAdmin &&
        access.role === SupportStaffRole.AGENT &&
        conversation.assignedAgentId !== userId
      ) {
        throw new ForbiddenException('Диалог закреплён за другим оператором');
      }
    }
    return this.prisma.supportMessage.findMany({
      where: { conversationId },
      orderBy: [{ createdAt: 'asc' }, { id: 'asc' }],
      take: 200,
      select: {
        id: true,
        conversationId: true,
        senderId: true,
        text: true,
        createdAt: true,
        readAt: true,
        sender: { select: { name: true } },
      },
    });
  }

  async sendMessage(
    conversationId: string,
    senderId: string,
    isAdmin: boolean,
    text: string,
    clientMessageId?: string,
  ) {
    if (typeof text !== 'string')
      throw new BadRequestException('Введите сообщение');
    const normalized = text.trim();
    if (!normalized) throw new BadRequestException('Введите сообщение');
    if (normalized.length > 2000)
      throw new BadRequestException('Сообщение слишком длинное');
    if (
      clientMessageId &&
      (clientMessageId.length > 100 || !/^[\w-]+$/.test(clientMessageId))
    ) {
      throw new BadRequestException('Некорректный идентификатор сообщения');
    }

    const conversation = await this.getConversation(conversationId);
    if (conversation.status === SupportConversationStatus.CLOSED) {
      throw new ConflictException('Диалог закрыт');
    }
    if (conversation.customerId !== senderId) {
      const access = await this.staffAccess(senderId, isAdmin);
      if (!access.isAdmin && access.role !== SupportStaffRole.AGENT) {
        throw new ForbiddenException('У вас нет права отвечать в диалоге');
      }
      if (!access.isAdmin && conversation.assignedAgentId !== senderId) {
        throw new ForbiddenException('Сначала примите диалог в работу');
      }
      if (!conversation.assignedAgentId) {
        throw new ConflictException('Сначала оператор должен принять диалог');
      }
    }

    if (clientMessageId) {
      const existing = await this.prisma.supportMessage.findFirst({
        where: { conversationId, senderId, clientMessageId },
        select: {
          id: true,
          conversationId: true,
          senderId: true,
          text: true,
          createdAt: true,
          readAt: true,
          sender: { select: { name: true } },
        },
      });
      if (existing) return existing;
    }

    return this.prisma.$transaction(async (tx) => {
      // Lock the conversation so a close/release cannot race with a message write.
      const locked = await tx.$queryRaw<Array<{ id: string }>>`
        SELECT "id" FROM "SupportConversation" WHERE "id" = ${conversationId} FOR UPDATE
      `;
      if (!locked.length) throw new NotFoundException('Диалог не найден');
      const current = await tx.supportConversation.findUniqueOrThrow({
        where: { id: conversationId },
      });
      if (current.status === SupportConversationStatus.CLOSED)
        throw new ConflictException('Диалог закрыт');
      if (
        senderId !== current.customerId &&
        current.assignedAgentId !== senderId &&
        !isAdmin
      ) {
        throw new ForbiddenException('Диалог закреплён за другим оператором');
      }
      const message = await tx.supportMessage.create({
        data: { conversationId, senderId, text: normalized, clientMessageId },
        select: {
          id: true,
          conversationId: true,
          senderId: true,
          text: true,
          createdAt: true,
          readAt: true,
          sender: { select: { name: true } },
        },
      });
      await tx.supportConversation.update({
        where: { id: conversationId },
        data: { updatedAt: new Date() },
      });
      return message;
    });
  }

  async markRead(conversationId: string, userId: string, isAdmin: boolean) {
    const conversation = await this.getConversation(conversationId);
    if (
      conversation.customerId !== userId &&
      conversation.assignedAgentId !== userId
    ) {
      await this.staffAccess(userId, isAdmin);
      if (!isAdmin) throw new ForbiddenException('Нет доступа к диалогу');
    }
    const readAt = new Date();
    await this.prisma.supportMessage.updateMany({
      where: { conversationId, senderId: { not: userId }, readAt: null },
      data: { readAt },
    });
    return { readAt };
  }

  async getQueue(userId: string, isAdmin: boolean) {
    await this.staffAccess(userId, isAdmin);
    return this.prisma.supportConversation.findMany({
      where: {
        status: SupportConversationStatus.WAITING,
        messages: { some: {} },
      },
      orderBy: { createdAt: 'asc' },
      include: {
        customer: { select: { id: true, name: true, email: true } },
        messages: {
          orderBy: { createdAt: 'desc' },
          take: 1,
          select: { text: true, createdAt: true },
        },
      },
    });
  }

  async getAssigned(userId: string, isAdmin: boolean) {
    await this.staffAccess(userId, isAdmin);
    return this.prisma.supportConversation.findMany({
      where: isAdmin
        ? { status: SupportConversationStatus.ACTIVE }
        : { status: SupportConversationStatus.ACTIVE, assignedAgentId: userId },
      orderBy: { updatedAt: 'desc' },
      include: {
        customer: { select: { id: true, name: true, email: true } },
        assignedAgent: { select: { id: true, name: true } },
        assignments: {
          orderBy: { assignedAt: 'asc' },
          include: { agent: { select: { id: true, name: true, email: true } } },
        },
        messages: {
          orderBy: { createdAt: 'desc' },
          take: 1,
          select: { text: true, createdAt: true },
        },
      },
    });
  }

  async getHistory(userId: string, isAdmin: boolean) {
    const access = await this.staffAccess(userId, isAdmin);
    if (!isAdmin && access.role !== SupportStaffRole.SUPERAGENT) {
      throw new ForbiddenException('История доступна руководителю поддержки');
    }
    return this.prisma.supportConversation.findMany({
      where: { status: SupportConversationStatus.CLOSED },
      orderBy: { closedAt: 'desc' },
      take: 100,
      include: {
        customer: { select: { id: true, name: true, email: true } },
        assignedAgent: { select: { id: true, name: true } },
        assignments: {
          orderBy: { assignedAt: 'asc' },
          include: { agent: { select: { id: true, name: true, email: true } } },
        },
        messages: {
          orderBy: { createdAt: 'desc' },
          take: 1,
          select: { text: true, createdAt: true },
        },
      },
    });
  }

  async claim(conversationId: string, userId: string, isAdmin: boolean) {
    const access = await this.staffAccess(userId, isAdmin);
    if (!isAdmin && access.role !== SupportStaffRole.AGENT)
      throw new ForbiddenException('Только оператор может принять диалог');
    try {
      return await this.prisma.$transaction(async (tx) => {
        if (!isAdmin) {
          await tx.$queryRaw`SELECT "id" FROM "SupportStaff" WHERE "userId" = ${userId} FOR UPDATE`;
          const currentStaff = await tx.supportStaff.findUnique({
            where: { userId },
            select: { role: true, isActive: true },
          });
          if (
            !currentStaff?.isActive ||
            currentStaff.role !== SupportStaffRole.AGENT
          ) {
            throw new ForbiddenException(
              'У вас больше нет доступа принимать обращения',
            );
          }
        }
        const changed = await tx.supportConversation.updateMany({
          where: {
            id: conversationId,
            status: SupportConversationStatus.WAITING,
            assignedAgentId: null,
          },
          data: {
            status: SupportConversationStatus.ACTIVE,
            assignedAgentId: userId,
            updatedAt: new Date(),
          },
        });
        if (changed.count !== 1)
          throw new ConflictException(
            'Диалог уже принял другой оператор или он больше не ожидает ответа',
          );
        await tx.supportAssignment.create({
          data: { conversationId, agentId: userId },
        });
        return tx.supportConversation.findUniqueOrThrow({
          where: { id: conversationId },
          include: {
            customer: { select: { id: true, name: true, email: true } },
          },
        });
      });
    } catch (error) {
      if (error instanceof HttpException) throw error;
      // The partial unique index prevents an agent from claiming two chats concurrently.
      throw new ConflictException(
        'У вас уже есть активный диалог или его принял другой оператор',
      );
    }
  }

  async release(conversationId: string, userId: string, isAdmin: boolean) {
    const access = await this.staffAccess(userId, isAdmin);
    if (!isAdmin && access.role !== SupportStaffRole.AGENT) {
      throw new ForbiddenException(
        'Только оператор может вернуть диалог в очередь',
      );
    }
    return this.prisma.$transaction(async (tx) => {
      await tx.$queryRaw`SELECT "id" FROM "SupportConversation" WHERE "id" = ${conversationId} FOR UPDATE`;
      const conversation = await tx.supportConversation.findUnique({
        where: { id: conversationId },
      });
      if (!conversation) throw new NotFoundException('Диалог не найден');
      if (
        conversation.status !== SupportConversationStatus.ACTIVE ||
        (!isAdmin && conversation.assignedAgentId !== userId)
      ) {
        throw new ConflictException('Этот диалог нельзя вернуть в очередь');
      }
      if (conversation.assignedAgentId) {
        await tx.supportAssignment.updateMany({
          where: {
            conversationId,
            agentId: conversation.assignedAgentId,
            releasedAt: null,
          },
          data: { releasedAt: new Date() },
        });
      }
      return tx.supportConversation.update({
        where: { id: conversationId },
        data: {
          status: SupportConversationStatus.WAITING,
          assignedAgentId: null,
          updatedAt: new Date(),
        },
      });
    });
  }

  async close(
    conversationId: string,
    userId: string,
    isAdmin: boolean,
    outcome: SupportConversationOutcome | undefined,
    note?: string,
  ) {
    const access = await this.staffAccess(userId, isAdmin);
    if (!isAdmin && access.role !== SupportStaffRole.AGENT) {
      throw new ForbiddenException('Только оператор может завершить диалог');
    }
    if (
      !outcome ||
      !Object.values(SupportConversationOutcome).includes(outcome)
    )
      throw new BadRequestException('Укажите результат обращения');
    return this.prisma.$transaction(async (tx) => {
      await tx.$queryRaw`SELECT "id" FROM "SupportConversation" WHERE "id" = ${conversationId} FOR UPDATE`;
      const conversation = await tx.supportConversation.findUnique({
        where: { id: conversationId },
      });
      if (!conversation) throw new NotFoundException('Диалог не найден');
      if (
        conversation.status !== SupportConversationStatus.ACTIVE ||
        (!isAdmin && conversation.assignedAgentId !== userId)
      ) {
        throw new ConflictException('Этот диалог нельзя закрыть');
      }
      const now = new Date();
      if (conversation.assignedAgentId) {
        await tx.supportAssignment.updateMany({
          where: {
            conversationId,
            agentId: conversation.assignedAgentId,
            releasedAt: null,
          },
          data: { releasedAt: now },
        });
      }
      return tx.supportConversation.update({
        where: { id: conversationId },
        data: {
          status: SupportConversationStatus.CLOSED,
          outcome,
          outcomeNote: note?.trim().slice(0, 1000) || null,
          closedAt: now,
          updatedAt: now,
        },
      });
    });
  }

  async getConversation(id: string) {
    const conversation = await this.prisma.supportConversation.findUnique({
      where: { id },
    });
    if (!conversation) throw new NotFoundException('Диалог не найден');
    return conversation;
  }

  async provisionStaff(email: string, role: SupportStaffRole) {
    const normalizedEmail = email.trim().toLowerCase();
    const user = await this.prisma.user.findUnique({
      where: { email: normalizedEmail },
      select: { id: true, name: true, email: true },
    });
    if (!user) throw new NotFoundException('Аккаунт с таким email не найден');
    const staff = await this.prisma.supportStaff.upsert({
      where: { userId: user.id },
      create: { userId: user.id, role, isActive: true },
      update: { role, isActive: true },
    });
    return { ...staff, user };
  }

  async removeStaff(userId: string) {
    return this.prisma.$transaction(async (tx) => {
      await tx.$queryRaw`SELECT "id" FROM "SupportStaff" WHERE "userId" = ${userId} FOR UPDATE`;
      const staff = await tx.supportStaff.findUnique({ where: { userId } });
      if (!staff) throw new NotFoundException('Сотрудник поддержки не найден');
      const activeChats = await tx.supportConversation.findMany({
        where: {
          assignedAgentId: userId,
          status: SupportConversationStatus.ACTIVE,
        },
        select: { id: true },
      });
      const conversationIds = activeChats.map(({ id }) => id);
      if (conversationIds.length) {
        const now = new Date();
        await tx.supportAssignment.updateMany({
          where: {
            agentId: userId,
            conversationId: { in: conversationIds },
            releasedAt: null,
          },
          data: { releasedAt: now },
        });
        await tx.supportConversation.updateMany({
          where: {
            id: { in: conversationIds },
            assignedAgentId: userId,
            status: SupportConversationStatus.ACTIVE,
          },
          data: {
            assignedAgentId: null,
            status: SupportConversationStatus.WAITING,
            updatedAt: now,
          },
        });
      }
      await tx.supportStaff.update({
        where: { userId },
        data: { isActive: false },
      });
      return { success: true, releasedConversationIds: conversationIds };
    });
  }

  async listStaff() {
    return this.prisma.supportStaff.findMany({
      where: { isActive: true },
      orderBy: { createdAt: 'asc' },
      include: { user: { select: { id: true, name: true, email: true } } },
    });
  }

  async getSupportRole(userId: string) {
    const staff = await this.prisma.supportStaff.findUnique({
      where: { userId },
      select: { role: true, isActive: true },
    });
    return staff?.isActive ? staff : null;
  }
}
