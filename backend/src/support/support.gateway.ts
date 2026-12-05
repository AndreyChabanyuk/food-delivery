import { Logger } from '@nestjs/common';
import {
  Ack,
  ConnectedSocket,
  MessageBody,
  OnGatewayInit,
  SubscribeMessage,
  WebSocketGateway,
  WebSocketServer,
} from '@nestjs/websockets';
import type { DefaultEventsMap, Server, Socket } from 'socket.io';
import { AuthService } from '../auth/auth.service';
import { requireSessionUser } from '../operations/session-auth';
import { SupportService } from './support.service';

type SocketData = { userId?: string; cookie?: string };
type SupportSocket = Socket<
  DefaultEventsMap,
  DefaultEventsMap,
  DefaultEventsMap,
  SocketData
>;
type AckResult = { ok: true } | { error: string };

@WebSocketGateway({
  namespace: '/support',
  cors: {
    origin: (process.env.FRONTEND_URL ?? 'http://localhost:3000')
      .split(',')
      .map((origin) => origin.trim())
      .filter(Boolean),
    credentials: true,
  },
})
export class SupportGateway implements OnGatewayInit {
  private readonly logger = new Logger(SupportGateway.name);

  @WebSocketServer()
  private server!: Server;

  constructor(
    private readonly auth: AuthService,
    private readonly support: SupportService,
  ) {}

  afterInit(server: Server) {
    server.use((client, next) => {
      void requireSessionUser(this.auth, client.handshake.headers.cookie)
        .then((user) => {
          const socket = client as SupportSocket;
          socket.data.userId = user.id;
          socket.data.cookie = client.handshake.headers.cookie;
          next();
        })
        .catch(() => next(new Error('Требуется авторизация')));
    });
  }

  @SubscribeMessage('support:join')
  async join(
    @MessageBody() body: { conversationId: string },
    @ConnectedSocket() client: SupportSocket,
    @Ack() acknowledge?: (result: AckResult) => void,
  ) {
    try {
      const user = await this.currentUser(client);
      if (!body?.conversationId || body.conversationId.length > 100)
        throw new Error('Некорректный запрос');
      await this.support.getMessages(
        body.conversationId,
        user.id,
        user.role === 'ADMIN',
      );
      await client.join(this.room(body.conversationId));
      acknowledge?.({ ok: true });
    } catch {
      acknowledge?.({ error: 'Нет доступа к этому чату' });
    }
  }

  @SubscribeMessage('support:send')
  async send(
    @MessageBody()
    body: { conversationId: string; text: string; clientMessageId?: string },
    @ConnectedSocket() client: SupportSocket,
    @Ack() acknowledge?: (result: AckResult & { message?: unknown }) => void,
  ) {
    try {
      const user = await this.currentUser(client);
      if (
        !body?.conversationId ||
        body.conversationId.length > 100 ||
        typeof body.text !== 'string'
      ) {
        throw new Error('Некорректный запрос');
      }
      const message = await this.support.sendMessage(
        body.conversationId,
        user.id,
        user.role === 'ADMIN',
        body.text,
        body.clientMessageId,
      );
      this.server
        .to(this.room(body.conversationId))
        .emit('support:message', message);
      this.server.to(this.room(body.conversationId)).emit('support:updated');
      acknowledge?.({ ok: true, message });
    } catch (error) {
      this.logger.debug(error);
      acknowledge?.({
        error:
          error instanceof Error
            ? error.message
            : 'Не удалось отправить сообщение',
      });
    }
  }

  notifyConversation(conversationId: string, event: 'support:updated') {
    this.server?.to(this.room(conversationId)).emit(event);
    // Payload-free notification: clients refresh authorized REST data for the queue.
    this.server?.emit('support:queueUpdated');
  }

  broadcastMessage(conversationId: string, message: unknown) {
    this.server?.to(this.room(conversationId)).emit('support:message', message);
    this.notifyConversation(conversationId, 'support:updated');
  }

  private async currentUser(client: SupportSocket) {
    const user = await requireSessionUser(this.auth, client.data.cookie);
    if (user.id !== client.data.userId) throw new Error('Сессия изменилась');
    return user;
  }

  private room(id: string) {
    return `support:${id}`;
  }
}
