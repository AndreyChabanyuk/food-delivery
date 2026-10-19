import { ForbiddenException, UnauthorizedException } from '@nestjs/common';
import { AuthService } from '../auth/auth.service';

export async function requireSessionUser(
  auth: AuthService,
  cookieHeader?: string,
) {
  const encodedToken = cookieHeader
    ?.split(';')
    .map((part) => part.trim())
    .find((part) => part.startsWith('food_delivery_access='))
    ?.slice('food_delivery_access='.length);
  if (!encodedToken) throw new UnauthorizedException('Требуется авторизация');

  try {
    return await auth.getCurrentUser(decodeURIComponent(encodedToken));
  } catch {
    throw new UnauthorizedException('Требуется авторизация');
  }
}

export async function requireAdmin(auth: AuthService, cookieHeader?: string) {
  const user = await requireSessionUser(auth, cookieHeader);
  if (user.role !== 'ADMIN') throw new ForbiddenException('Недостаточно прав');
  return user;
}
