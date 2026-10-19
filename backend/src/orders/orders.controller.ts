import {
  Body,
  Controller,
  Get,
  Headers,
  Param,
  Post,
  UnauthorizedException,
} from '@nestjs/common';
import { AuthService } from '../auth/auth.service';
import {
  CreateOrderDto,
  OrderItemsDto,
  YooKassaNotificationDto,
} from './dto/order.dto';
import { OrdersService } from './orders.service';

@Controller('orders')
export class OrdersController {
  constructor(
    private readonly orders: OrdersService,
    private readonly auth: AuthService,
  ) {}

  @Post('quote')
  quote(@Body() body: OrderItemsDto) {
    return this.orders.quote(body.items);
  }

  @Post()
  async create(
    @Body() body: CreateOrderDto,
    @Headers('cookie') cookie?: string,
  ) {
    const token = cookie
      ?.split(';')
      .map((part) => part.trim())
      .find((part) => part.startsWith('food_delivery_access='))
      ?.slice('food_delivery_access='.length);
    let userId: string | undefined;
    if (token) {
      try {
        userId = (await this.auth.getCurrentUser(decodeURIComponent(token))).id;
      } catch {
        userId = undefined;
      }
    }
    return this.orders.create(body, userId);
  }

  @Get('my')
  async myOrders(@Headers('cookie') cookie?: string) {
    const token = cookie
      ?.split(';')
      .map((part) => part.trim())
      .find((part) => part.startsWith('food_delivery_access='))
      ?.slice('food_delivery_access='.length);
    if (!token) throw new UnauthorizedException('Требуется авторизация');

    try {
      const user = await this.auth.getCurrentUser(decodeURIComponent(token));
      return this.orders.listForUser(user.id);
    } catch {
      throw new UnauthorizedException('Требуется авторизация');
    }
  }

  @Get(':id/payment-status')
  paymentStatus(@Param('id') id: string) {
    return this.orders.getPaymentStatus(id);
  }

  @Post('payments/yookassa/webhook')
  yookassaWebhook(@Body() body: YooKassaNotificationDto) {
    return this.orders.handleYooKassaNotification(body);
  }
}
