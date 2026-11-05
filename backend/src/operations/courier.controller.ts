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
  UpdateCourierAvailabilityDto,
  UpdateCourierLocationDto,
  UpdateDeliveryStatusDto,
  SubmitCourierApplicationDto,
} from './operations.dto';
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

  @Get('deliveries/history')
  async deliveryHistory(@Headers('cookie') cookie?: string) {
    const user = await requireSessionUser(this.auth, cookie);
    return this.operations.listCourierDeliveryHistory(user.id);
  }

  @Get('status')
  async status(@Headers('cookie') cookie?: string) {
    const user = await requireSessionUser(this.auth, cookie);
    return this.operations.getCourierStatus(user.id);
  }

  @Get('application')
  async application(@Headers('cookie') cookie?: string) {
    const user = await requireSessionUser(this.auth, cookie);
    return this.operations.getCourierApplication(user.id);
  }

  @Post('application')
  async submitApplication(
    @Body() body: SubmitCourierApplicationDto,
    @Headers('cookie') cookie?: string,
  ) {
    const user = await requireSessionUser(this.auth, cookie);
    return this.operations.submitCourierApplication(user.id, body);
  }

  @Patch('availability')
  async updateAvailability(
    @Body() body: UpdateCourierAvailabilityDto,
    @Headers('cookie') cookie?: string,
  ) {
    const user = await requireSessionUser(this.auth, cookie);
    return this.operations.updateCourierAvailability(user.id, body);
  }

  @Patch('location')
  async updateLocation(
    @Body() body: UpdateCourierLocationDto,
    @Headers('cookie') cookie?: string,
  ) {
    const user = await requireSessionUser(this.auth, cookie);
    return this.operations.updateCourierLocation(user.id, body);
  }

  @Patch('deliveries/:deliveryId/decline')
  async declineDelivery(
    @Param('deliveryId') deliveryId: string,
    @Headers('cookie') cookie?: string,
  ) {
    const user = await requireSessionUser(this.auth, cookie);
    return this.operations.declineDelivery(deliveryId, user.id);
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
