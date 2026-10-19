import { Module } from '@nestjs/common';
import { AuthModule } from '../auth/auth.module';
import { AdminController } from './admin.controller';
import { CourierController } from './courier.controller';
import { RestaurantController } from './restaurant.controller';
import { OperationsService } from './operations.service';

@Module({
  imports: [AuthModule],
  controllers: [AdminController, RestaurantController, CourierController],
  providers: [OperationsService],
})
export class OperationsModule {}
