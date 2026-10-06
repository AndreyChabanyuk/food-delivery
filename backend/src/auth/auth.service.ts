import {
  ConflictException,
  Injectable,
  InternalServerErrorException,
  ServiceUnavailableException,
  UnauthorizedException,
} from '@nestjs/common';
import {
  createHmac,
  randomBytes,
  randomInt,
  scrypt as scryptCallback,
  timingSafeEqual,
} from 'node:crypto';
import { promisify } from 'node:util';
import nodemailer from 'nodemailer';
import { PrismaService } from '../prisma/prisma.service';
import { LoginDto } from './dto/login.dto';
import { ConfirmRegistrationDto, RegisterDto } from './dto/register.dto';

const scrypt = promisify(scryptCallback);
const SESSION_TTL_SECONDS = 60 * 60 * 24 * 7;

type SessionPayload = { sub: string; email: string; exp: number };

@Injectable()
export class AuthService {
  constructor(private readonly prisma: PrismaService) {}

  async register(body: RegisterDto) {
    const email = body.email.trim().toLowerCase();
    if (await this.prisma.user.findUnique({ where: { email } })) {
      throw new ConflictException(
        'Пользователь с таким email уже зарегистрирован',
      );
    }

    const code = randomInt(100000, 1000000).toString();
    const passwordHash = await this.hashPassword(body.password);
    const pending = await this.prisma.pendingRegistration.upsert({
      where: { email },
      create: {
        email,
        fullName: body.fullName.trim(),
        passwordHash,
        codeHash: this.hashRegistrationCode(email, code),
        expiresAt: new Date(Date.now() + 10 * 60 * 1000),
        attempts: 0,
      },
      update: {
        fullName: body.fullName.trim(),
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
    const email = body.email.trim().toLowerCase();
    const user = await this.prisma.user.findUnique({ where: { email } });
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
      }),
      user: { id: user.id, name: user.name, email: user.email },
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
    if (!user || !user.emailVerified || user.email !== session.email) {
      throw new UnauthorizedException();
    }
    return { id: user.id, name: user.name, email: user.email };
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
}
