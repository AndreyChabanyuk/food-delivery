import {
  ArrayMaxSize,
  IsArray,
  IsBoolean,
  IsEmail,
  IsEnum,
  IsIn,
  IsInt,
  IsNumber,
  IsOptional,
  MaxLength,
  IsString,
  Matches,
  Max,
  Min,
  MinLength,
  ValidateNested,
} from 'class-validator';
import { Type } from 'class-transformer';
import {
  DeliveryStatus,
  CourierApplicationStatus,
  CourierTransport,
  OrderStatus,
  RestaurantStaffRole,
  RestaurantStatus,
  TasteProfile,
} from '@prisma/client';

export class SubmitCourierApplicationDto {
  @IsString()
  @MinLength(2)
  @MaxLength(120)
  fullName!: string;

  @IsString()
  @Matches(/^[+\d\s().-]+$/)
  @MinLength(10)
  @MaxLength(24)
  phone!: string;

  @IsString()
  @MinLength(2)
  @MaxLength(100)
  city!: string;

  @IsEnum(CourierTransport)
  transport!: CourierTransport;

  @IsOptional()
  @IsString()
  @MaxLength(100)
  experience?: string;

  @IsOptional()
  @IsString()
  @MaxLength(1000)
  comment?: string;
}

export class ReviewCourierApplicationDto {
  @IsEnum(CourierApplicationStatus)
  status!: CourierApplicationStatus;
}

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

export class ReportKitchenIssueDto {
  @IsString()
  @Matches(/\S/)
  @MinLength(5)
  @MaxLength(1000)
  reason!: string;
}

export class ResolveKitchenIssueDto {
  @IsIn(['CONTINUE', 'CANCEL'])
  decision!: 'CONTINUE' | 'CANCEL';

  @IsOptional()
  @IsString()
  @MaxLength(500)
  note?: string;
}

export class UpdateDeliveryStatusDto {
  @IsEnum(DeliveryStatus)
  status!: DeliveryStatus;
}

export class UpdateCourierAvailabilityDto {
  @IsBoolean()
  isOnline!: boolean;

  @IsNumber()
  @Min(-90)
  @Max(90)
  latitude!: number;

  @IsNumber()
  @Min(-180)
  @Max(180)
  longitude!: number;
}

export class UpdateCourierLocationDto {
  @IsNumber()
  @Min(-90)
  @Max(90)
  latitude!: number;

  @IsNumber()
  @Min(-180)
  @Max(180)
  longitude!: number;
}

export class UpdateRestaurantLocationDto {
  @IsNumber()
  @Min(-90)
  @Max(90)
  latitude!: number;

  @IsNumber()
  @Min(-180)
  @Max(180)
  longitude!: number;
}

export class UpdateRestaurantStatusDto {
  @IsEnum(RestaurantStatus)
  status!: RestaurantStatus;
}

export class UpdateManagedRestaurantStatusDto {
  @IsIn([RestaurantStatus.OPEN, RestaurantStatus.BUSY, RestaurantStatus.CLOSED])
  status!: RestaurantStatus;
}

export class RestaurantHoursEntryDto {
  @IsInt()
  @Min(0)
  @Max(6)
  dayOfWeek!: number;

  @IsString()
  @Matches(/^(?:[01]\d|2[0-3]):[0-5]\d$/)
  openTime!: string;

  @IsString()
  @Matches(/^(?:[01]\d|2[0-3]):[0-5]\d$/)
  closeTime!: string;
}

export class UpdateRestaurantHoursDto {
  @IsArray()
  @ArrayMaxSize(7)
  @ValidateNested({ each: true })
  @Type(() => RestaurantHoursEntryDto)
  hours!: RestaurantHoursEntryDto[];
}

export class UpdateMenuItemVariantDto {
  @IsString()
  @MinLength(1)
  @MaxLength(80)
  id!: string;

  @IsString()
  @MinLength(1)
  @MaxLength(80)
  name!: string;

  @IsInt()
  @Min(0)
  @Max(1_000_000)
  price!: number;
}

export class UpdateRestaurantMenuItemDto {
  @IsInt()
  @Min(1)
  catalogVersion!: number;

  @IsString()
  @MinLength(1)
  @MaxLength(160)
  name!: string;

  @IsOptional()
  @IsString()
  @MaxLength(2000)
  description?: string | null;

  @IsBoolean()
  isActive!: boolean;

  @IsEnum(TasteProfile)
  tasteProfile!: TasteProfile;

  @IsArray()
  @ArrayMaxSize(20)
  @ValidateNested({ each: true })
  @Type(() => UpdateMenuItemVariantDto)
  variants!: UpdateMenuItemVariantDto[];

  @IsArray()
  @ArrayMaxSize(30)
  @ValidateNested({ each: true })
  @Type(() => UpdateMenuItemIngredientDto)
  ingredients!: UpdateMenuItemIngredientDto[];
}

export class UpdateMenuItemIngredientDto {
  @IsString()
  @MinLength(1)
  @MaxLength(80)
  name!: string;

  @IsBoolean()
  isRequired!: boolean;

  @IsBoolean()
  canRemove!: boolean;

  @IsInt()
  @Min(0)
  @Max(100)
  position!: number;

  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0.1)
  @Max(5000)
  gramsPerReferenceServing!: number;

  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0)
  @Max(10000)
  proteinPerReferenceServing!: number;

  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0)
  @Max(10000)
  fatPerReferenceServing!: number;

  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0)
  @Max(10000)
  carbsPerReferenceServing!: number;

  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0)
  @Max(50000)
  caloriesPerReferenceServing!: number;

  @IsBoolean()
  nutritionIsEstimate!: boolean;
}
