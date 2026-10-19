import { Body, Controller, Get, Headers, Param, Patch } from '@nestjs/common';
import { AuthService } from '../auth/auth.service';
import { OperationsService } from './operations.service';
import { UpdateDeliveryStatusDto } from './operations.dto';
import { requireSessionUser } from './session-auth';

@Controller('courier')
export class CourierController {
  constructor(
    private readonly operations: OperationsService,
    private readonly auth: AuthService,
  ) {}

  @Get('deliveries')
  async deliveries(@Headers('cookie') cookie?: string) {
    const user = await requireSessionUser(this.auth, cookie);
    return this.operations.listCourierDeliveries(user.id);
  }

  @Patch('deliveries/:deliveryId/status')
  async updateDeliveryStatus(
    @Param('deliveryId') deliveryId: string,
    @Body() body: UpdateDeliveryStatusDto,
    @Headers('cookie') cookie?: string,
  ) {
    const user = await requireSessionUser(this.auth, cookie);
    return this.operations.updateDeliveryStatus(
      deliveryId,
      body.status,
      user.id,
    );
  }
}
