import {
  IsEmail,
  IsNotEmpty,
  IsString,
  Matches,
  MinLength,
  MaxLength,
} from 'class-validator';
import { Transform } from 'class-transformer';

export class RegisterDto {
  @IsString()
  @Transform(({ value }: { value: string }) => {
    if (typeof value !== 'string') {
      return value;
    }
    return value.trim();
  })
  @IsNotEmpty({ message: 'Введите ФИО' })
  @MinLength(2, { message: 'ФИО должно содержать минимум 2 символа' })
  @MaxLength(120, { message: 'ФИО слишком длинное' })
  fullName!: string;

  @IsEmail()
  email!: string;

  @IsString()
  @IsNotEmpty()
  @Matches(/^[+\d\s().-]+$/)
  phone!: string;

  @IsString()
  @IsNotEmpty()
  @MinLength(6, { message: 'Пароль должен содержать минимум 6 символов' })
  @Matches(/[A-ZА-ЯЁ]/, {
    message: 'Пароль должен содержать хотя бы одну заглавную букву',
  })
  @Matches(/\d/, { message: 'Пароль должен содержать хотя бы одну цифру' })
  @Matches(/[^\p{L}\p{N}\s]/u, {
    message: 'Пароль должен содержать хотя бы один специальный символ',
  })
  password!: string;
}

export class ConfirmRegistrationDto {
  @IsEmail()
  email!: string;

  @IsString()
  @Matches(/^\d{6}$/, { message: 'Введите шестизначный код из письма' })
  code!: string;
}
