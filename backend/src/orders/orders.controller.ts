import {
  Body,
  Controller,
  Get,
  Headers,
  Param,
  Patch,
  Post,
  UnauthorizedException,
} from '@nestjs/common';
import { AuthService } from '../auth/auth.service';
import { requireSessionUser } from '../operations/session-auth';
import {
  CreateOrderDto,
  OrderQuoteDto,
  SubmitOrderReviewDto,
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
  async quote(@Body() body: OrderQuoteDto, @Headers('cookie') cookie?: string) {
    const userId = await this.getOptionalUserId(cookie);
    return this.orders.quote(
      body.items,
      undefined,
      userId,
      body.promoCode,
      body.phone,
    );
  }

  @Post()
  async create(
    @Body() body: CreateOrderDto,
    @Headers('cookie') cookie?: string,
  ) {
    const userId = await this.getOptionalUserId(cookie);
    return this.orders.create(body, userId);
  }

  private async getOptionalUserId(cookie?: string) {
    const token = cookie
      ?.split(';')
      .map((part) => part.trim())
      .find((part) => part.startsWith('food_delivery_access='))
      ?.slice('food_delivery_access='.length);
    if (!token) return undefined;
    try {
      return (await this.auth.getCurrentUser(decodeURIComponent(token))).id;
    } catch {
      return undefined;
    }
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

  @Get('notifications')
  async notifications(@Headers('cookie') cookie?: string) {
    const user = await requireSessionUser(this.auth, cookie);
    return this.orders.listNotifications(user.id);
  }

  @Patch('notifications/read-all')
  async markAllNotificationsRead(@Headers('cookie') cookie?: string) {
    const user = await requireSessionUser(this.auth, cookie);
    return this.orders.markAllNotificationsRead(user.id);
  }

  @Patch('notifications/:id/read')
  async markNotificationRead(
    @Param('id') id: string,
    @Headers('cookie') cookie?: string,
  ) {
    const user = await requireSessionUser(this.auth, cookie);
    return this.orders.markNotificationRead(user.id, id);
  }

  @Post(':id/repeat')
  async repeatOrder(
    @Param('id') id: string,
    @Headers('cookie') cookie?: string,
  ) {
    const user = await requireSessionUser(this.auth, cookie);
    return this.orders.repeatOrder(user.id, id);
  }

  @Post(':id/reviews/restaurant')
  async reviewRestaurant(
    @Param('id') id: string,
    @Body() body: SubmitOrderReviewDto,
    @Headers('cookie') cookie?: string,
  ) {
    const user = await requireSessionUser(this.auth, cookie);
    return this.orders.submitRestaurantReview(user.id, id, body);
  }

  @Post(':id/reviews/courier')
  async reviewCourier(
    @Param('id') id: string,
    @Body() body: SubmitOrderReviewDto,
    @Headers('cookie') cookie?: string,
  ) {
    const user = await requireSessionUser(this.auth, cookie);
    return this.orders.submitCourierReview(user.id, id, body);
  }

  @Get(':id/payment-status')
  async paymentStatus(
    @Param('id') id: string,
    @Headers('cookie') cookie?: string,
    @Headers('x-payment-status-token') accessToken?: string,
  ) {
    let userId: string | undefined;
    try {
      userId = (await requireSessionUser(this.auth, cookie)).id;
    } catch {
      // Guest checkout uses a one-order bearer token instead of an account session.
    }
    return this.orders.getPaymentStatus(id, userId, accessToken);
  }

  @Post('payments/yookassa/webhook')
  yookassaWebhook(@Body() body: YooKassaNotificationDto) {
    return this.orders.handleYooKassaNotification(body);
  }
}
