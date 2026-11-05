import {
  Body,
  Controller,
  Get,
  Headers,
  Param,
  Patch,
  Put,
} from '@nestjs/common';
import { AuthService } from '../auth/auth.service';
import { OperationsService } from './operations.service';
import {
  UpdateManagedRestaurantStatusDto,
  UpdateRestaurantMenuItemDto,
  UpdateRestaurantHoursDto,
  UpdateRestaurantOrderStatusDto,
  ResolveKitchenIssueDto,
} from './operations.dto';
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

  @Get('workspace')
  async workspace(@Headers('cookie') cookie?: string) {
    const user = await requireSessionUser(this.auth, cookie);
    return this.operations.listRestaurantWorkspace(user.id);
  }

  @Get(':restaurantId/menu')
  async menu(
    @Param('restaurantId') restaurantId: string,
    @Headers('cookie') cookie?: string,
  ) {
    const user = await requireSessionUser(this.auth, cookie);
    return this.operations.getManagedRestaurantMenu(user.id, restaurantId);
  }

  @Patch(':restaurantId/menu-items/:itemId')
  async updateMenuItem(
    @Param('restaurantId') restaurantId: string,
    @Param('itemId') itemId: string,
    @Body() body: UpdateRestaurantMenuItemDto,
    @Headers('cookie') cookie?: string,
  ) {
    const user = await requireSessionUser(this.auth, cookie);
    return this.operations.updateManagedRestaurantMenuItem(
      user.id,
      restaurantId,
      itemId,
      body,
    );
  }

  @Patch(':restaurantId/status')
  async updateRestaurantStatus(
    @Param('restaurantId') restaurantId: string,
    @Body() body: UpdateManagedRestaurantStatusDto,
    @Headers('cookie') cookie?: string,
  ) {
    const user = await requireSessionUser(this.auth, cookie);
    return this.operations.updateManagedRestaurantStatus(
      user.id,
      restaurantId,
      body.status,
    );
  }

  @Put(':restaurantId/hours')
  async updateRestaurantHours(
    @Param('restaurantId') restaurantId: string,
    @Body() body: UpdateRestaurantHoursDto,
    @Headers('cookie') cookie?: string,
  ) {
    const user = await requireSessionUser(this.auth, cookie);
    return this.operations.updateManagedRestaurantHours(
      user.id,
      restaurantId,
      body.hours,
    );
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

  @Patch('orders/:orderId/kitchen-issue')
  async resolveKitchenIssue(
    @Param('orderId') orderId: string,
    @Body() body: ResolveKitchenIssueDto,
    @Headers('cookie') cookie?: string,
  ) {
    const user = await requireSessionUser(this.auth, cookie);
    return this.operations.resolveKitchenIssue(user.id, orderId, body);
  }
}
