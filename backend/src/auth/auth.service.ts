import {
  BadRequestException,
  ConflictException,
  Injectable,
  InternalServerErrorException,
  Logger,
  NotFoundException,
  ServiceUnavailableException,
  UnauthorizedException,
} from '@nestjs/common';
import {
  createHmac,
  randomBytes,
  randomInt,
  randomUUID,
  scrypt as scryptCallback,
  timingSafeEqual,
} from 'node:crypto';
import { mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import { extname, join, resolve } from 'node:path';
import { promisify } from 'node:util';
import nodemailer from 'nodemailer';
import type { Role } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { LoginDto } from './dto/login.dto';
import { ConfirmRegistrationDto, RegisterDto } from './dto/register.dto';
import {
  RequestPasswordResetDto,
  ResetPasswordDto,
} from './dto/password-reset.dto';

const scrypt = promisify(scryptCallback);
const SESSION_TTL_SECONDS = 60 * 60 * 24 * 7;

type SessionPayload = { sub: string; email: string; exp: number; ver?: number };
type UploadedAvatar = {
  originalname: string;
  mimetype: string;
  buffer: Buffer;
};

const avatarMimeTypes = {
  '.jpg': 'image/jpeg',
  '.png': 'image/png',
  '.svg': 'image/svg+xml',
  '.webp': 'image/webp',
} as const;
const avatarDirectory = resolve(process.cwd(), 'uploads', 'avatars');

function validateAvatar(file: UploadedAvatar) {
  const extension = extname(file.originalname).toLowerCase();
  const expectedMimeType =
    avatarMimeTypes[extension as keyof typeof avatarMimeTypes];
  if (
    !expectedMimeType ||
    (file.mimetype && file.mimetype !== expectedMimeType)
  ) {
    throw new BadRequestException(
      'Неверный формат изображения. Выберите JPG, PNG, SVG или WebP.',
    );
  }

  const { buffer } = file;
  const isJpeg =
    extension === '.jpg' &&
    buffer.length >= 3 &&
    buffer[0] === 0xff &&
    buffer[1] === 0xd8 &&
    buffer[2] === 0xff;
  const isPng =
    extension === '.png' &&
    buffer.length >= 8 &&
    buffer
      .subarray(0, 8)
      .equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]));
  const isWebp =
    extension === '.webp' &&
    buffer.length >= 12 &&
    buffer.toString('ascii', 0, 4) === 'RIFF' &&
    buffer.toString('ascii', 8, 12) === 'WEBP';
  const svg =
    extension === '.svg'
      ? buffer
          .toString('utf8')
          .replace(/^\uFEFF/, '')
          .trim()
      : '';
  const isSvg =
    extension === '.svg' &&
    /^(?:<\?xml[^>]*>\s*)?<svg(?:\s|>)/i.test(svg) &&
    !/<!doctype|<!entity|<script\b|<foreignobject\b|<iframe\b|<object\b|<embed\b|\bon[a-z]+\s*=|javascript\s*:|<\?xml-stylesheet/i.test(
      svg,
    ) &&
    !/(?:href|xlink:href)\s*=\s*["'](?!#)|url\(\s*["']?(?!#)/i.test(svg);

  if (!isJpeg && !isPng && !isWebp && !isSvg) {
    throw new BadRequestException(
      'Неверный формат изображения. Выберите JPG, PNG, SVG или WebP.',
    );
  }

  return extension;
}

function getAvatarFilePath(filename: string) {
  if (!/^[\da-f-]{36}\.(?:jpg|png|svg|webp)$/i.test(filename)) {
    throw new NotFoundException('Фото не найдено');
  }
  return join(avatarDirectory, filename);
}

@Injectable()
export class AuthService {
  private readonly logger = new Logger(AuthService.name);

  constructor(private readonly prisma: PrismaService) {}

  async register(body: RegisterDto) {
    const email = body.email.trim().toLowerCase();
    const phone = this.normalizePhone(body.phone);
    const [existingEmail, existingPhone] = await Promise.all([
      this.prisma.user.findUnique({ where: { email }, select: { id: true } }),
      this.prisma.user.findUnique({ where: { phone }, select: { id: true } }),
    ]);
    if (existingEmail) {
      throw new ConflictException(
        'Этот email уже зарегистрирован. Войдите или восстановите пароль.',
      );
    }
    if (existingPhone) {
      throw new ConflictException(
        'Этот номер телефона уже привязан к аккаунту. Войдите по нему или укажите другой номер.',
      );
    }
    const pendingWithPhone = await this.prisma.pendingRegistration.findUnique({
      where: { phone },
    });
    if (pendingWithPhone && pendingWithPhone.email !== email) {
      throw new ConflictException(
        'Этот телефон уже используется для другой регистрации',
      );
    }

    const code = randomInt(100000, 1000000).toString();
    const passwordHash = await this.hashPassword(body.password);
    const pending = await this.prisma.pendingRegistration.upsert({
      where: { email },
      create: {
        email,
        phone,
        fullName: body.fullName.trim(),
        passwordHash,
        codeHash: this.hashRegistrationCode(email, code),
        expiresAt: new Date(Date.now() + 10 * 60 * 1000),
        attempts: 0,
      },
      update: {
        fullName: body.fullName.trim(),
        phone,
        passwordHash,
        codeHash: this.hashRegistrationCode(email, code),
        expiresAt: new Date(Date.now() + 10 * 60 * 1000),
        attempts: 0,
      },
    });

    try {
      await this.sendConfirmationEmail(email, code);
    } catch {
      await this.prisma.pendingRegistration.delete({
        where: { id: pending.id },
      });
      throw new ServiceUnavailableException(
        'Не удалось отправить письмо. Попробуйте позже.',
      );
    }

    return {
      success: true,
      message: 'Мы отправили шестизначный код подтверждения на вашу почту.',
    };
  }

  async confirmRegistration(body: ConfirmRegistrationDto) {
    const email = body.email.trim().toLowerCase();
    const pending = await this.prisma.pendingRegistration.findUnique({
      where: { email },
    });
    if (!pending || pending.expiresAt <= new Date()) {
      throw new UnauthorizedException(
        'Код недействителен или срок его действия истёк. Запросите новый.',
      );
    }
    if (pending.attempts >= 5) {
      throw new UnauthorizedException(
        'Превышено число попыток. Запросите новый код.',
      );
    }

    const expected = Buffer.from(pending.codeHash);
    const actual = Buffer.from(this.hashRegistrationCode(email, body.code));
    if (
      expected.length !== actual.length ||
      !timingSafeEqual(expected, actual)
    ) {
      await this.prisma.pendingRegistration.update({
        where: { id: pending.id },
        data: { attempts: { increment: 1 } },
      });
      throw new UnauthorizedException('Неверный код подтверждения.');
    }

    await this.prisma.$transaction(async (transaction) => {
      await transaction.user.create({
        data: {
          email: pending.email,
          phone: pending.phone,
          name: pending.fullName,
          password: pending.passwordHash,
          emailVerified: true,
        },
      });
      await transaction.pendingRegistration.delete({
        where: { id: pending.id },
      });
    });

    return { success: true, message: 'Почта подтверждена, аккаунт создан.' };
  }

  async login(body: LoginDto) {
    const identifier = body.identifier.trim();
    const user = identifier.includes('@')
      ? await this.prisma.user.findUnique({
          where: { email: identifier.toLowerCase() },
        })
      : await this.prisma.user.findUnique({
          where: { phone: this.normalizePhone(identifier) },
        });
    if (
      !user ||
      !user.emailVerified ||
      !(await this.verifyPassword(body.password, user.password))
    ) {
      throw new UnauthorizedException(
        'Неверный email или пароль, либо email ещё не подтверждён',
      );
    }

    if (!user.password.startsWith('scrypt$')) {
      await this.prisma.user.update({
        where: { id: user.id },
        data: { password: await this.hashPassword(body.password) },
      });
    }

    return {
      token: this.createSessionToken({
        sub: user.id,
        email: user.email,
        exp: Math.floor(Date.now() / 1000) + SESSION_TTL_SECONDS,
        ver: user.sessionVersion,
      }),
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        avatarUrl: user.avatarUrl,
        ...(await this.getUserAccess(user.id, user.role)),
      },
    };
  }

  verifySession(token: string): SessionPayload {
    const parts = token.split('.');
    if (parts.length !== 3) throw new UnauthorizedException();
    const [header, payload, signature] = parts;
    const expected = this.sign(`${header}.${payload}`);
    const actualBuffer = Buffer.from(signature);
    const expectedBuffer = Buffer.from(expected);
    if (
      actualBuffer.length !== expectedBuffer.length ||
      !timingSafeEqual(actualBuffer, expectedBuffer)
    ) {
      throw new UnauthorizedException();
    }

    try {
      const parsed = JSON.parse(
        Buffer.from(payload, 'base64url').toString('utf8'),
      ) as SessionPayload;
      if (!parsed.sub || parsed.exp <= Math.floor(Date.now() / 1000))
        throw new UnauthorizedException();
      return parsed;
    } catch {
      throw new UnauthorizedException();
    }
  }

  async getCurrentUser(token: string) {
    const session = this.verifySession(token);
    const user = await this.prisma.user.findUnique({
      where: { id: session.sub },
    });
    if (
      !user ||
      !user.emailVerified ||
      user.email !== session.email ||
      (session.ver ?? 0) !== user.sessionVersion
    ) {
      throw new UnauthorizedException();
    }
    return {
      id: user.id,
      name: user.name,
      email: user.email,
      phone: user.phone,
      avatarUrl: user.avatarUrl,
      ...(await this.getUserAccess(user.id, user.role)),
    };
  }

  async uploadAvatar(token: string, file: UploadedAvatar) {
    const currentUser = await this.getCurrentUser(token);
    if (file.buffer.length > 5 * 1024 * 1024) {
      throw new BadRequestException(
        'Размер изображения не должен превышать 5 МБ.',
      );
    }
    const extension = validateAvatar(file);
    const filename = `${randomUUID()}${extension}`;
    const avatarUrl = `/api/auth/avatars/${filename}`;
    const filePath = getAvatarFilePath(filename);

    await mkdir(avatarDirectory, { recursive: true });
    await writeFile(filePath, file.buffer, { flag: 'wx' });
    try {
      await this.prisma.user.update({
        where: { id: currentUser.id },
        data: { avatarUrl },
      });
    } catch (error) {
      await rm(filePath, { force: true });
      throw error;
    }

    await this.removeStoredAvatar(currentUser.avatarUrl);
    return { avatarUrl };
  }

  async deleteAvatar(token: string) {
    const currentUser = await this.getCurrentUser(token);
    await this.prisma.user.update({
      where: { id: currentUser.id },
      data: { avatarUrl: null },
    });
    await this.removeStoredAvatar(currentUser.avatarUrl);
    return { avatarUrl: null };
  }

  async readAvatar(filename: string) {
    const filePath = getAvatarFilePath(filename);
    try {
      return {
        buffer: await readFile(filePath),
        mimeType:
          avatarMimeTypes[extname(filename) as keyof typeof avatarMimeTypes],
      };
    } catch {
      throw new NotFoundException('Фото не найдено');
    }
  }

  private async removeStoredAvatar(avatarUrl: string | null) {
    const filename = avatarUrl?.startsWith('/api/auth/avatars/')
      ? avatarUrl.slice('/api/auth/avatars/'.length)
      : null;
    if (!filename) return;
    try {
      await rm(getAvatarFilePath(filename), { force: true });
    } catch {
      // Keep a failed file cleanup from breaking an otherwise successful profile update.
    }
  }

  private async getUserAccess(userId: string, role: Role) {
    const [restaurantStaff, courier] = await Promise.all([
      this.prisma.restaurantStaff.findMany({
        where: { userId, isActive: true },
        select: {
          id: true,
          role: true,
          restaurant: { select: { id: true, name: true } },
        },
      }),
      this.prisma.courier.findFirst({
        where: { userId, isActive: true },
        select: { id: true },
      }),
    ]);
    return { role, restaurantStaff, courierId: courier?.id ?? null };
  }

  async requestPasswordReset(body: RequestPasswordResetDto) {
    const email = body.email.trim().toLowerCase();
    const genericResponse = {
      success: true,
      message:
        'Если аккаунт с такой почтой существует, мы отправили ссылку для смены пароля.',
    };
    const user = await this.prisma.user.findUnique({ where: { email } });
    if (!user || !user.emailVerified) return genericResponse;

    const now = new Date();
    const currentToken = await this.prisma.passwordResetToken.findUnique({
      where: { userId: user.id },
    });
    if (
      currentToken &&
      now.getTime() - currentToken.createdAt.getTime() < 60_000
    ) {
      return genericResponse;
    }

    const token = randomBytes(32).toString('base64url');
    const tokenHash = this.hashPasswordResetToken(token);
    const expiresAt = new Date(now.getTime() + 30 * 60 * 1000);
    await this.prisma.passwordResetToken.upsert({
      where: { userId: user.id },
      create: { userId: user.id, tokenHash, expiresAt, createdAt: now },
      update: { tokenHash, expiresAt, createdAt: now },
    });

    try {
      await this.sendPasswordResetEmail(email, token);
    } catch (error) {
      this.logger.error('Could not send password reset email', error);
      await this.prisma.passwordResetToken.deleteMany({
        where: { userId: user.id, tokenHash },
      });
    }

    return genericResponse;
  }

  async resetPassword(body: ResetPasswordDto) {
    const tokenHash = this.hashPasswordResetToken(body.token);
    const resetToken = await this.prisma.passwordResetToken.findUnique({
      where: { tokenHash },
    });
    if (!resetToken || resetToken.expiresAt <= new Date()) {
      throw new UnauthorizedException(
        'Ссылка недействительна или срок её действия истёк. Запросите новую.',
      );
    }

    const passwordHash = await this.hashPassword(body.password);
    await this.prisma.$transaction(async (transaction) => {
      const currentToken = await transaction.passwordResetToken.findUnique({
        where: { id: resetToken.id },
      });
      if (!currentToken || currentToken.expiresAt <= new Date()) {
        throw new UnauthorizedException(
          'Ссылка недействительна или срок её действия истёк. Запросите новую.',
        );
      }
      await transaction.user.update({
        where: { id: currentToken.userId },
        data: {
          password: passwordHash,
          sessionVersion: { increment: 1 },
        },
      });
      await transaction.passwordResetToken.delete({
        where: { id: currentToken.id },
      });
    });

    return { success: true, message: 'Пароль успешно изменён.' };
  }

  private normalizePhone(value: string) {
    const digits = value.replace(/\D/g, '');
    if (digits.length === 10) return `+7${digits}`;
    if (digits.length === 11 && digits.startsWith('8')) {
      return `+7${digits.slice(1)}`;
    }
    if (digits.length === 11 && digits.startsWith('7')) return `+${digits}`;
    throw new BadRequestException(
      'Введите корректный российский номер телефона',
    );
  }

  get sessionTtlSeconds() {
    return SESSION_TTL_SECONDS;
  }

  private createSessionToken(payload: SessionPayload) {
    const header = Buffer.from(
      JSON.stringify({ alg: 'HS256', typ: 'JWT' }),
    ).toString('base64url');
    const body = Buffer.from(JSON.stringify(payload)).toString('base64url');
    return `${header}.${body}.${this.sign(`${header}.${body}`)}`;
  }

  private sign(value: string) {
    const secret = process.env.JWT_SECRET;
    if (!secret || secret.length < 32) {
      throw new InternalServerErrorException(
        'JWT_SECRET должен быть задан и содержать не менее 32 символов',
      );
    }
    return createHmac('sha256', secret).update(value).digest('base64url');
  }

  private hashRegistrationCode(email: string, code: string) {
    const secret = process.env.JWT_SECRET;
    if (!secret || secret.length < 32) {
      throw new InternalServerErrorException(
        'JWT_SECRET должен быть задан и содержать не менее 32 символов',
      );
    }
    return createHmac('sha256', secret)
      .update(`${email}:${code}`)
      .digest('hex');
  }

  private hashPasswordResetToken(token: string) {
    const secret = process.env.JWT_SECRET;
    if (!secret || secret.length < 32) {
      throw new InternalServerErrorException(
        'JWT_SECRET должен быть задан и содержать не менее 32 символов',
      );
    }
    return createHmac('sha256', secret)
      .update(`password-reset:${token}`)
      .digest('hex');
  }

  private async hashPassword(password: string) {
    const salt = randomBytes(16).toString('hex');
    const key = (await scrypt(password, salt, 64)) as Buffer;
    return `scrypt$${salt}$${key.toString('hex')}`;
  }

  private async verifyPassword(password: string, storedHash: string) {
    if (!storedHash.startsWith('scrypt$')) {
      const passwordBuffer = Buffer.from(password);
      const legacyBuffer = Buffer.from(storedHash);
      return (
        passwordBuffer.length === legacyBuffer.length &&
        timingSafeEqual(passwordBuffer, legacyBuffer)
      );
    }
    const [, salt, expectedHex] = storedHash.split('$');
    if (!salt || !expectedHex) return false;
    const expected = Buffer.from(expectedHex, 'hex');
    const actual = (await scrypt(password, salt, expected.length)) as Buffer;
    return (
      expected.length === actual.length && timingSafeEqual(expected, actual)
    );
  }

  private async sendConfirmationEmail(email: string, code: string) {
    const { SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASSWORD, MAIL_FROM } =
      process.env;
    if (!SMTP_HOST || !SMTP_PORT || !MAIL_FROM) {
      throw new Error('SMTP settings are missing');
    }
    const transporter = nodemailer.createTransport({
      host: SMTP_HOST,
      port: Number(SMTP_PORT),
      secure: Number(SMTP_PORT) === 465,
      auth:
        SMTP_USER && SMTP_PASSWORD
          ? { user: SMTP_USER, pass: SMTP_PASSWORD }
          : undefined,
    });
    await transporter.sendMail({
      from: MAIL_FROM,
      to: email,
      subject: 'Код подтверждения регистрации',
      text: `Ваш код подтверждения: ${code}. Он действует 10 минут.`,
      html: `<p>Ваш код подтверждения:</p><p style="font-size:28px;font-weight:bold;letter-spacing:8px">${code}</p><p>Код действует 10 минут.</p>`,
    });
  }

  private async sendPasswordResetEmail(email: string, token: string) {
    const {
      SMTP_HOST,
      SMTP_PORT,
      SMTP_USER,
      SMTP_PASSWORD,
      MAIL_FROM,
      APP_URL,
    } = process.env;
    if (!SMTP_HOST || !SMTP_PORT || !MAIL_FROM) {
      throw new Error('SMTP settings are missing');
    }
    const baseUrl = (APP_URL || 'http://localhost:3000').replace(/\/+$/, '');
    const resetUrl = `${baseUrl}/authorization/reset-password?token=${encodeURIComponent(token)}`;
    const transporter = nodemailer.createTransport({
      host: SMTP_HOST,
      port: Number(SMTP_PORT),
      secure: Number(SMTP_PORT) === 465,
      auth:
        SMTP_USER && SMTP_PASSWORD
          ? { user: SMTP_USER, pass: SMTP_PASSWORD }
          : undefined,
    });
    await transporter.sendMail({
      from: MAIL_FROM,
      to: email,
      subject: 'Смена пароля',
      text: `Чтобы задать новый пароль, откройте ссылку: ${resetUrl}. Ссылка действует 30 минут и может быть использована один раз. Если вы не запрашивали смену пароля, просто проигнорируйте это письмо.`,
      html: `<p>Мы получили запрос на смену пароля.</p><p><a href="${resetUrl}">Задать новый пароль</a></p><p>Ссылка действует 30 минут и может быть использована один раз.</p><p>Если вы не запрашивали смену пароля, проигнорируйте это письмо.</p>`,
    });
  }
}
