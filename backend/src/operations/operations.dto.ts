import { IsEmail, IsEnum, IsString, MinLength } from 'class-validator';
import {
  DeliveryStatus,
  OrderStatus,
  RestaurantStaffRole,
  RestaurantStatus,
} from '@prisma/client';

export class AssignRestaurantStaffDto {
  @IsEmail()
  email!: string;

  @IsEnum(RestaurantStaffRole)
  role!: RestaurantStaffRole;
}

export class RegisterCourierDto {
  @IsEmail()
  email!: string;
}

export class AssignCourierDto {
  @IsString()
  @MinLength(1)
  courierId!: string;
}

export class UpdateRestaurantOrderStatusDto {
  @IsEnum(OrderStatus)
  status!: OrderStatus;
}

export class UpdateDeliveryStatusDto {
  @IsEnum(DeliveryStatus)
  status!: DeliveryStatus;
}

export class UpdateRestaurantStatusDto {
  @IsEnum(RestaurantStatus)
  status!: RestaurantStatus;
}
