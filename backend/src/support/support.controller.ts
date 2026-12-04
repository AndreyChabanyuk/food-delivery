import {
  BadRequestException,
  Body,
  Controller,
  Delete,
  ForbiddenException,
  Get,
  Headers,
  Param,
  Patch,
  Post,
} from '@nestjs/common';
import { SupportConversationOutcome } from '@prisma/client';
import { SupportStaffRole } from '@prisma/client';
import { AuthService } from '../auth/auth.service';
import { requireSessionUser } from '../operations/session-auth';
import { SupportGateway } from './support.gateway';
import { SupportService } from './support.service';

@Controller('support')
export class SupportController {
  constructor(
    private readonly auth: AuthService,
    private readonly support: SupportService,
    private readonly gateway: SupportGateway,
  ) {}

  private async session(cookie?: string) {
    return requireSessionUser(this.auth, cookie);
  }

  @Get('conversation')
  async getConversation(@Headers('cookie') cookie?: string) {
    const user = await this.session(cookie);
    return this.support.getMyConversation(user.id);
  }

  @Get('me')
  async getMySupportAccess(@Headers('cookie') cookie?: string) {
    const user = await this.session(cookie);
    const staff = await this.support.getSupportRole(user.id);
    return {
      userId: user.id,
      isAdmin: user.role === 'ADMIN',
      role: staff?.role ?? null,
    };
  }

  @Get('staff')
  async getStaff(@Headers('cookie') cookie?: string) {
    const user = await this.session(cookie);
    if (user.role !== 'ADMIN') throw new ForbiddenException('Нет доступа');
    return this.support.listStaff();
  }

  @Post('staff')
  async provisionStaff(
    @Body() body: { email: string; role: SupportStaffRole },
    @Headers('cookie') cookie?: string,
  ) {
    const user = await this.session(cookie);
    if (user.role !== 'ADMIN') throw new ForbiddenException('Нет доступа');
    if (
      !body?.email?.includes('@') ||
      !Object.values(SupportStaffRole).includes(body.role)
    ) {
      throw new BadRequestException(
        'Укажите email и роль сотрудника поддержки',
      );
    }
    return this.support.provisionStaff(body.email, body.role);
  }

  @Post('conversations/:conversationId/messages')
  async sendMessage(
    @Param('conversationId') conversationId: string,
    @Body() body: { text: string; clientMessageId?: string },
    @Headers('cookie') cookie?: string,
  ) {
    const user = await this.session(cookie);
    const message = await this.support.sendMessage(
      conversationId,
      user.id,
      user.role === 'ADMIN',
      body?.text ?? '',
      body?.clientMessageId,
    );
    this.gateway.broadcastMessage(conversationId, message);
    return message;
  }

  @Delete('staff/:userId')
  async removeStaff(
    @Param('userId') userId: string,
    @Headers('cookie') cookie?: string,
  ) {
    const user = await this.session(cookie);
    if (user.role !== 'ADMIN') throw new ForbiddenException('Нет доступа');
    const result = await this.support.removeStaff(userId);
    for (const conversationId of result.releasedConversationIds) {
      this.gateway.notifyConversation(conversationId, 'support:updated');
    }
    return result;
  }

  @Post('conversation')
  async openConversation(@Headers('cookie') cookie?: string) {
    const user = await this.session(cookie);
    const conversation = await this.support.openConversation(user.id);
    return conversation;
  }

  @Get('conversations/:conversationId/messages')
  async getMessages(
    @Param('conversationId') conversationId: string,
    @Headers('cookie') cookie?: string,
  ) {
    const user = await this.session(cookie);
    return this.support.getMessages(
      conversationId,
      user.id,
      user.role === 'ADMIN',
    );
  }

  @Get('queue')
  async getQueue(@Headers('cookie') cookie?: string) {
    const user = await this.session(cookie);
    return this.support.getQueue(user.id, user.role === 'ADMIN');
  }

  @Get('assigned')
  async getAssigned(@Headers('cookie') cookie?: string) {
    const user = await this.session(cookie);
    return this.support.getAssigned(user.id, user.role === 'ADMIN');
  }

  @Get('history')
  async getHistory(@Headers('cookie') cookie?: string) {
    const user = await this.session(cookie);
    return this.support.getHistory(user.id, user.role === 'ADMIN');
  }

  @Post('conversations/:conversationId/claim')
  async claim(
    @Param('conversationId') conversationId: string,
    @Headers('cookie') cookie?: string,
  ) {
    const user = await this.session(cookie);
    const conversation = await this.support.claim(
      conversationId,
      user.id,
      user.role === 'ADMIN',
    );
    this.gateway.notifyConversation(conversationId, 'support:updated');
    return conversation;
  }

  @Patch('conversations/:conversationId/release')
  async release(
    @Param('conversationId') conversationId: string,
    @Headers('cookie') cookie?: string,
  ) {
    const user = await this.session(cookie);
    const result = await this.support.release(
      conversationId,
      user.id,
      user.role === 'ADMIN',
    );
    this.gateway.notifyConversation(conversationId, 'support:updated');
    return result;
  }

  @Patch('conversations/:conversationId/close')
  async close(
    @Param('conversationId') conversationId: string,
    @Body() body: { outcome: SupportConversationOutcome; note?: string },
    @Headers('cookie') cookie?: string,
  ) {
    const user = await this.session(cookie);
    const conversation = await this.support.close(
      conversationId,
      user.id,
      user.role === 'ADMIN',
      body?.outcome,
      body?.note,
    );
    this.gateway.notifyConversation(conversationId, 'support:updated');
    return conversation;
  }

  @Patch('conversations/:conversationId/read')
  async markRead(
    @Param('conversationId') conversationId: string,
    @Headers('cookie') cookie?: string,
  ) {
    const user = await this.session(cookie);
    return this.support.markRead(
      conversationId,
      user.id,
      user.role === 'ADMIN',
    );
  }
}
