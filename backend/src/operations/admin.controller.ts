import {
  Body,
  Controller,
  Delete,
  Get,
  Headers,
  Param,
  Patch,
  Post,
} from '@nestjs/common';
import { AuthService } from '../auth/auth.service';
import { OperationsService } from './operations.service';
import {
  AssignCourierDto,
  AssignRestaurantStaffDto,
  RegisterCourierDto,
  UpdateRestaurantOrderStatusDto,
  UpdateRestaurantStatusDto,
  UpdateRestaurantLocationDto,
  ReviewCourierApplicationDto,
} from './operations.dto';
import { requireAdmin } from './session-auth';

@Controller('admin')
export class AdminController {
  constructor(
    private readonly operations: OperationsService,
    private readonly auth: AuthService,
  ) {}

  @Get('dashboard')
  async dashboard(@Headers('cookie') cookie?: string) {
    await requireAdmin(this.auth, cookie);
    return this.operations.getAdminDashboard();
  }

  @Post('restaurants/:restaurantId/staff')
  async assignStaff(
    @Param('restaurantId') restaurantId: string,
    @Body() body: AssignRestaurantStaffDto,
    @Headers('cookie') cookie?: string,
  ) {
    await requireAdmin(this.auth, cookie);
    return this.operations.assignRestaurantStaff(
      restaurantId,
      body.email,
      body.role,
    );
  }

  @Patch('restaurants/:restaurantId/status')
  async updateRestaurantStatus(
    @Param('restaurantId') restaurantId: string,
    @Body() body: UpdateRestaurantStatusDto,
    @Headers('cookie') cookie?: string,
  ) {
    await requireAdmin(this.auth, cookie);
    return this.operations.updateRestaurantStatus(restaurantId, body.status);
  }

  @Patch('restaurants/:restaurantId/location')
  async updateRestaurantLocation(
    @Param('restaurantId') restaurantId: string,
    @Body() body: UpdateRestaurantLocationDto,
    @Headers('cookie') cookie?: string,
  ) {
    await requireAdmin(this.auth, cookie);
    return this.operations.updateRestaurantLocation(
      restaurantId,
      body.latitude,
      body.longitude,
    );
  }

  @Delete('restaurants/:restaurantId/staff/:staffId')
  async removeStaff(
    @Param('restaurantId') restaurantId: string,
    @Param('staffId') staffId: string,
    @Headers('cookie') cookie?: string,
  ) {
    await requireAdmin(this.auth, cookie);
    return this.operations.removeRestaurantStaff(restaurantId, staffId);
  }

  @Post('couriers')
  async registerCourier(
    @Body() body: RegisterCourierDto,
    @Headers('cookie') cookie?: string,
  ) {
    await requireAdmin(this.auth, cookie);
    return this.operations.registerCourier(body.email);
  }

  @Patch('courier-applications/:applicationId')
  async reviewCourierApplication(
    @Param('applicationId') applicationId: string,
    @Body() body: ReviewCourierApplicationDto,
    @Headers('cookie') cookie?: string,
  ) {
    await requireAdmin(this.auth, cookie);
    return this.operations.reviewCourierApplication(applicationId, body);
  }

  @Delete('couriers/:courierId')
  async deactivateCourier(
    @Param('courierId') courierId: string,
    @Headers('cookie') cookie?: string,
  ) {
    await requireAdmin(this.auth, cookie);
    return this.operations.deactivateCourier(courierId);
  }

  @Patch('orders/:orderId/status')
  async updateOrderStatus(
    @Param('orderId') orderId: string,
    @Body() body: UpdateRestaurantOrderStatusDto,
    @Headers('cookie') cookie?: string,
  ) {
    await requireAdmin(this.auth, cookie);
    return this.operations.updateRestaurantOrderStatus(
      orderId,
      body.status,
      '',
      true,
    );
  }

  @Post('orders/:orderId/courier')
  async assignCourier(
    @Param('orderId') orderId: string,
    @Body() body: AssignCourierDto,
    @Headers('cookie') cookie?: string,
  ) {
    await requireAdmin(this.auth, cookie);
    return this.operations.assignCourier(orderId, body.courierId);
  }
}
