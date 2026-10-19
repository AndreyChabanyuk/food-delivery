import { Body, Controller, Get, Headers, Param, Patch } from '@nestjs/common';
import { AuthService } from '../auth/auth.service';
import { OperationsService } from './operations.service';
import { UpdateRestaurantOrderStatusDto } from './operations.dto';
import { requireSessionUser } from './session-auth';

@Controller('restaurant')
export class RestaurantController {
  constructor(
    private readonly operations: OperationsService,
    private readonly auth: AuthService,
  ) {}

  @Get('orders')
  async orders(@Headers('cookie') cookie?: string) {
    const user = await requireSessionUser(this.auth, cookie);
    if (!user.restaurantStaff.length) return [];
    return this.operations.listRestaurantOrders(user.id);
  }

  @Patch('orders/:orderId/status')
  async updateOrderStatus(
    @Param('orderId') orderId: string,
    @Body() body: UpdateRestaurantOrderStatusDto,
    @Headers('cookie') cookie?: string,
  ) {
    const user = await requireSessionUser(this.auth, cookie);
    return this.operations.updateRestaurantOrderStatus(
      orderId,
      body.status,
      user.id,
    );
  }
}
