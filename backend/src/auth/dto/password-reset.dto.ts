import {
  IsEmail,
  IsNotEmpty,
  IsString,
  Matches,
  MaxLength,
  MinLength,
} from 'class-validator';

export class RequestPasswordResetDto {
  @IsEmail()
  email!: string;
}

export class ResetPasswordDto {
  @IsString()
  @IsNotEmpty()
  @MaxLength(200)
  token!: string;

  @IsString()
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
