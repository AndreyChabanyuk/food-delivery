import { Controller, Get, Headers, Param } from '@nestjs/common';
import { AuthService } from '../auth/auth.service';
import { requireSessionUser } from '../operations/session-auth';
import { ChatService } from './chat.service';

@Controller('chat/deliveries/:deliveryId/messages')
export class ChatController {
  constructor(
    private readonly chat: ChatService,
    private readonly auth: AuthService,
  ) {}

  @Get()
  async getMessages(
    @Param('deliveryId') deliveryId: string,
    @Headers('cookie') cookie?: string,
  ) {
    const user = await requireSessionUser(this.auth, cookie);
    return this.chat.getMessages(deliveryId, user.id);
  }
}
