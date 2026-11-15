import { IsString, MaxLength, MinLength } from 'class-validator';

export class SearchCatalogDto {
  @IsString()
  @MinLength(2)
  @MaxLength(80)
  q!: string;
}
