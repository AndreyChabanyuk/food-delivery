import {
  Ack,
  ConnectedSocket,
  MessageBody,
  OnGatewayInit,
  SubscribeMessage,
  WebSocketGateway,
  WebSocketServer,
} from '@nestjs/websockets';
import { Logger } from '@nestjs/common';
import type { DefaultEventsMap, Server, Socket } from 'socket.io';
import { AuthService } from '../auth/auth.service';
import { requireSessionUser } from '../operations/session-auth';
import { ChatService } from './chat.service';

type AckResult = { ok: true } | { error: string };
type ChatSocketData = { userId?: string; sessionCookie?: string };
type ChatSocket = Socket<
  DefaultEventsMap,
  DefaultEventsMap,
  DefaultEventsMap,
  ChatSocketData
>;
type SendAckResult =
  | { message: Awaited<ReturnType<ChatService['sendMessage']>> }
  | { error: string };

@WebSocketGateway({
  cors: {
    origin: (process.env.FRONTEND_URL ?? 'http://localhost:3000')
      .split(',')
      .map((origin) => origin.trim())
      .filter(Boolean),
    credentials: true,
  },
})
export class ChatGateway implements OnGatewayInit {
  private readonly logger = new Logger(ChatGateway.name);

  @WebSocketServer()
  private server!: Server;

  constructor(
    private readonly chat: ChatService,
    private readonly auth: AuthService,
  ) {}

  afterInit(server: Server) {
    server.use((client, next) => {
      const chatClient = client as ChatSocket;
      void requireSessionUser(this.auth, client.handshake.headers.cookie)
        .then((user) => {
          chatClient.data.userId = user.id;
          chatClient.data.sessionCookie = client.handshake.headers.cookie;
          next();
        })
        .catch(() => next(new Error('Требуется авторизация')));
    });
  }

  @SubscribeMessage('chat:join')
  async joinDelivery(
    @MessageBody() body: { deliveryId: string },
    @ConnectedSocket() client: ChatSocket,
    @Ack() acknowledge: ((result: AckResult) => void) | undefined,
  ) {
    try {
      const userId = await this.requireUser(client);
      if (
        !userId ||
        typeof body?.deliveryId !== 'string' ||
        body.deliveryId.length > 100
      ) {
        throw new Error('Некорректный запрос');
      }
      await this.chat.assertCanJoin(body.deliveryId, userId);
      await client.join(this.room(body.deliveryId));
      acknowledge?.({ ok: true });
    } catch {
      acknowledge?.({ error: 'Нет доступа к чату этой доставки' });
    }
  }

  @SubscribeMessage('chat:send')
  async sendMessage(
    @MessageBody() body: { deliveryId: string; text: string },
    @ConnectedSocket() client: ChatSocket,
    @Ack() acknowledge: ((result: SendAckResult) => void) | undefined,
  ) {
    try {
      const userId = await this.requireUser(client);
      if (
        !userId ||
        typeof body?.deliveryId !== 'string' ||
        body.deliveryId.length > 100 ||
        typeof body?.text !== 'string' ||
        body.text.length > 2000
      ) {
        throw new Error('Некорректный запрос');
      }
      const message = await this.chat.sendMessage(
        body.deliveryId,
        userId,
        body.text,
      );
      this.server.to(this.room(body.deliveryId)).emit('chat:message', message);
      acknowledge?.({ message });
    } catch (error) {
      this.logger.debug(error);
      acknowledge?.({ error: 'Не удалось отправить сообщение' });
    }
  }

  @SubscribeMessage('chat:read')
  async markRead(
    @MessageBody() body: { deliveryId: string },
    @ConnectedSocket() client: ChatSocket,
    @Ack() acknowledge: ((result: AckResult) => void) | undefined,
  ) {
    try {
      const userId = await this.requireUser(client);
      if (
        typeof body?.deliveryId !== 'string' ||
        body.deliveryId.length > 100
      ) {
        throw new Error('Некорректный запрос');
      }
      const result = await this.chat.markRead(body.deliveryId, userId);
      this.server.to(this.room(body.deliveryId)).emit('chat:read', {
        deliveryId: body.deliveryId,
        readerId: userId,
        readAt: result.readAt,
      });
      acknowledge?.({ ok: true });
    } catch {
      acknowledge?.({ error: 'Не удалось отметить сообщения прочитанными' });
    }
  }

  private async requireUser(client: ChatSocket) {
    const user = await requireSessionUser(this.auth, client.data.sessionCookie);
    if (user.id !== client.data.userId) throw new Error('Сессия изменилась');
    return user.id;
  }

  private room(deliveryId: string) {
    return `delivery:${deliveryId}`;
  }
}
