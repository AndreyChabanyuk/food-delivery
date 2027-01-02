import {
  ArrayMaxSize,
  IsArray,
  IsIn,
  IsInt,
  MaxLength,
  IsOptional,
  IsString,
  IsNumber,
  Max,
  Min,
  MinLength,
  Validate,
  ValidatorConstraint,
  ValidatorConstraintInterface,
  ValidateNested,
  IsObject,
} from 'class-validator';
import { Type } from 'class-transformer';

export class OrderLineDto {
  @IsString()
  @MinLength(1)
  variantId!: string;

  @IsInt()
  @Min(1)
  @Max(50)
  quantity!: number;

  @IsInt()
  @Min(1)
  catalogVersion!: number;

  @IsInt()
  @Min(0)
  priceSnapshot!: number;

  @IsArray()
  @ArrayMaxSize(20)
  @IsString({ each: true })
  @MaxLength(80, { each: true })
  removedIngredients!: string[];
}

export class OrderItemsDto {
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => OrderLineDto)
  items!: OrderLineDto[];
}

export class OrderQuoteDto extends OrderItemsDto {
  @IsOptional()
  @IsString()
  @MaxLength(32)
  promoCode?: string;

  @IsOptional()
  @IsString()
  phone?: string;
}

export class SubmitOrderReviewDto {
  @IsInt()
  @Min(1)
  @Max(5)
  rating!: number;

  @IsOptional()
  @IsString()
  @MaxLength(1000)
  text?: string;
}

@ValidatorConstraint({ name: 'isRussianPhone', async: false })
class IsRussianPhoneConstraint implements ValidatorConstraintInterface {
  validate(value: unknown): boolean {
    if (typeof value !== 'string' || !/^[+\d\s().-]+$/.test(value))
      return false;
    const digits = value.replace(/\D/g, '');
    return (
      digits.length === 10 || (digits.length === 11 && /^[78]/.test(digits))
    );
  }

  defaultMessage(): string {
    return 'Введите корректный российский номер телефона';
  }
}

export class CreateOrderDto extends OrderItemsDto {
  @IsString() @MinLength(2) customerName!: string;
  @IsString() @Validate(IsRussianPhoneConstraint) phone!: string;
  @IsString() @MinLength(2) street!: string;
  @IsString() @MinLength(1) house!: string;
  @IsOptional() @IsNumber() @Min(-90) @Max(90) latitude?: number;
  @IsOptional() @IsNumber() @Min(-180) @Max(180) longitude?: number;
  @IsOptional() @IsString() apartment?: string;
  @IsOptional() @IsString() entrance?: string;
  @IsOptional() @IsString() comment?: string;
  @IsString() @MinLength(8) idempotencyKey!: string;
  @IsOptional() @IsString() @MaxLength(32) promoCode?: string;
  @IsIn(['CASH', 'CARD_ON_DELIVERY', 'ONLINE']) paymentMethod!:
    'CASH' | 'CARD_ON_DELIVERY' | 'ONLINE';
}

export class YooKassaObjectDto {
  @IsString()
  id!: string;
}

export class YooKassaNotificationDto {
  @IsString()
  event!: string;

  @IsObject()
  @ValidateNested()
  @Type(() => YooKassaObjectDto)
  object!: YooKassaObjectDto;
}
