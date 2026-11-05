import {
  BadRequestException,
  Body,
  Controller,
  Delete,
  Get,
  Headers,
  Param,
  Post,
  Req,
  Res,
  StreamableFile,
  UnauthorizedException,
  UploadedFile,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import type { Request, Response } from 'express';
import { AuthService } from './auth.service';
import { LoginDto } from './dto/login.dto';
import { ConfirmRegistrationDto, RegisterDto } from './dto/register.dto';
import {
  RequestPasswordResetDto,
  ResetPasswordDto,
} from './dto/password-reset.dto';

const SESSION_COOKIE = 'food_delivery_access';

@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post('register')
  register(@Body() body: RegisterDto) {
    return this.authService.register(body);
  }

  @Post('confirm-registration')
  confirmRegistration(@Body() body: ConfirmRegistrationDto) {
    return this.authService.confirmRegistration(body);
  }

  @Post('password-reset/request')
  requestPasswordReset(@Body() body: RequestPasswordResetDto) {
    return this.authService.requestPasswordReset(body);
  }

  @Post('password-reset/confirm')
  resetPassword(@Body() body: ResetPasswordDto) {
    return this.authService.resetPassword(body);
  }

  @Post('login')
  async login(
    @Body() body: LoginDto,
    @Res({ passthrough: true }) response: Response,
  ) {
    const { token, user } = await this.authService.login(body);
    response.cookie(SESSION_COOKIE, token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      path: '/',
      maxAge: this.authService.sessionTtlSeconds * 1000,
    });
    return { success: true, user };
  }

  @Get('me')
  async getCurrentUser(
    @Req() request: Request,
    @Res({ passthrough: true }) response: Response,
  ) {
    const token = this.readSessionCookie(request.headers.cookie);
    if (!token) return null;
    try {
      return await this.authService.getCurrentUser(token);
    } catch (error) {
      if (!(error instanceof UnauthorizedException)) throw error;
      response.clearCookie(SESSION_COOKIE, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'lax',
        path: '/',
      });
      return null;
    }
  }

  @Post('me/avatar')
  @UseInterceptors(
    FileInterceptor('file', { limits: { fileSize: 5 * 1024 * 1024 } }),
  )
  uploadAvatar(
    @Headers('cookie') cookie: string | undefined,
    @UploadedFile()
    file:
      { originalname: string; mimetype: string; buffer: Buffer } | undefined,
  ) {
    const token = this.readSessionCookie(cookie);
    if (!token) throw new UnauthorizedException();
    if (!file) {
      throw new BadRequestException('Выберите изображение для загрузки.');
    }
    return this.authService.uploadAvatar(token, file);
  }

  @Delete('me/avatar')
  deleteAvatar(@Headers('cookie') cookie: string | undefined) {
    const token = this.readSessionCookie(cookie);
    if (!token) throw new UnauthorizedException();
    return this.authService.deleteAvatar(token);
  }

  @Get('avatars/:filename')
  async getAvatar(
    @Param('filename') filename: string,
    @Res({ passthrough: true }) response: Response,
  ) {
    const { buffer, mimeType } = await this.authService.readAvatar(filename);
    response.set({
      'Content-Type': mimeType,
      'Content-Disposition': 'inline',
      'Cache-Control': 'public, max-age=31536000, immutable',
      'X-Content-Type-Options': 'nosniff',
      'Content-Security-Policy': "default-src 'none'; sandbox",
    });
    return new StreamableFile(buffer);
  }

  @Post('logout')
  logout(@Res({ passthrough: true }) response: Response) {
    response.clearCookie(SESSION_COOKIE, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      path: '/',
    });
    return { success: true };
  }

  private readSessionCookie(cookieHeader?: string) {
    const encodedValue = cookieHeader
      ?.split(';')
      .map((part) => part.trim())
      .find((part) => part.startsWith(`${SESSION_COOKIE}=`))
      ?.slice(SESSION_COOKIE.length + 1);
    if (!encodedValue) return undefined;
    try {
      return decodeURIComponent(encodedValue);
    } catch {
      return undefined;
    }
  }
}
