import {
  Body,
  Controller,
  Get,
  Headers,
  Param,
  Patch,
  Post,
} from '@nestjs/common';
import { AuthService } from '../auth/auth.service';
import { OperationsService } from './operations.service';
import {
  ReportKitchenIssueDto,
  UpdateRestaurantOrderStatusDto,
} from './operations.dto';
import { requireSessionUser } from './session-auth';

@Controller('kitchen')
export class KitchenController {
  constructor(
    private readonly operations: OperationsService,
    private readonly auth: AuthService,
  ) {}

  @Get('workspace')
  async workspace(@Headers('cookie') cookie?: string) {
    const user = await requireSessionUser(this.auth, cookie);
    return this.operations.listKitchenWorkspace(user.id);
  }

  @Get('orders')
  async orders(@Headers('cookie') cookie?: string) {
    const user = await requireSessionUser(this.auth, cookie);
    return this.operations.listKitchenOrders(user.id);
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

  @Post('orders/:orderId/issues')
  async reportIssue(
    @Param('orderId') orderId: string,
    @Body() body: ReportKitchenIssueDto,
    @Headers('cookie') cookie?: string,
  ) {
    const user = await requireSessionUser(this.auth, cookie);
    return this.operations.reportKitchenIssue(user.id, orderId, body);
  }
}
