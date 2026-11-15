import {
  IsNumber,
  IsOptional,
  IsString,
  Max,
  MaxLength,
  Min,
} from 'class-validator';

export class GeocodeAddressDto {
  @IsOptional()
  @IsString()
  @MaxLength(2048)
  uri?: string;

  @IsOptional()
  @IsString()
  @MaxLength(300)
  query?: string;

  @IsOptional()
  @IsNumber()
  @Min(-180)
  @Max(180)
  longitude?: number;

  @IsOptional()
  @IsNumber()
  @Min(-90)
  @Max(90)
  latitude?: number;
}
