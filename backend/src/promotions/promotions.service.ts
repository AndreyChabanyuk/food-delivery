import {
  Injectable,
  Logger,
  OnModuleDestroy,
  OnModuleInit,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class PromotionsService implements OnModuleInit, OnModuleDestroy {
  private readonly logger = new Logger(PromotionsService.name);
  private renewalTimer: ReturnType<typeof setInterval> | null = null;

  constructor(private readonly prisma: PrismaService) {}

  onModuleInit() {
    void this.renewExpiredPromotionsSafely();
    this.renewalTimer = setInterval(() => {
      void this.renewExpiredPromotionsSafely();
    }, 60_000);
  }

  onModuleDestroy() {
    if (this.renewalTimer) clearInterval(this.renewalTimer);
  }

  private async renewExpiredPromotionsSafely() {
    try {
      await this.renewExpiredPromotions();
    } catch (error: unknown) {
      this.logger.error(
        'Не удалось продлить завершившиеся акции',
        error instanceof Error ? error.stack : String(error),
      );
    }
  }

  private async renewExpiredPromotions() {
    const now = new Date();
    const expiredPromotions = await this.prisma.promotion.findMany({
      where: {
        isActive: true,
        autoRenew: true,
        endsAt: { lte: now },
      },
      select: { id: true, startsAt: true, endsAt: true },
    });

    for (const promotion of expiredPromotions) {
      const duration =
        promotion.endsAt.getTime() - promotion.startsAt.getTime();
      if (duration <= 0) {
        this.logger.warn(
          `Пропущена акция с некорректным сроком: ${promotion.id}`,
        );
        continue;
      }

      const elapsedCycles = Math.floor(
        (now.getTime() - promotion.startsAt.getTime()) / duration,
      );
      const startsAt = new Date(
        promotion.startsAt.getTime() + elapsedCycles * duration,
      );
      const endsAt = new Date(startsAt.getTime() + duration);

      const result = await this.prisma.promotion.updateMany({
        where: {
          id: promotion.id,
          isActive: true,
          autoRenew: true,
          startsAt: promotion.startsAt,
          endsAt: promotion.endsAt,
        },
        data: { startsAt, endsAt },
      });

      if (result.count === 1) {
        this.logger.log(
          `Акция ${promotion.id} продлена до ${endsAt.toISOString()}`,
        );
      }
    }
  }

  async getFeaturedPromotions() {
    const now = new Date();
    const promotionItems = await this.prisma.promotionItem.findMany({
      where: {
        promotion: {
          isActive: true,
          startsAt: { lte: now },
          endsAt: { gt: now },
        },
        variant: {
          menuItem: { isActive: true },
        },
      },
      take: 12,
      orderBy: { position: 'asc' },
      include: {
        promotion: {
          select: {
            name: true,
            startsAt: true,
            endsAt: true,
          },
        },
        variant: {
          include: {
            menuItem: {
              include: {
                category: {
                  include: {
                    menu: {
                      include: {
                        restaurant: {
                          select: {
                            id: true,
                            name: true,
                            slug: true,
                          },
                        },
                      },
                    },
                  },
                },
              },
            },
          },
        },
      },
    });

    return promotionItems.map(({ id, discountPercent, promotion, variant }) => {
      const originalPrice = variant.price;

      return {
        id,
        name: variant.menuItem.name,
        image: variant.menuItem.image,
        variantId: variant.id,
        variantName: variant.name,
        originalPrice,
        discountedPrice: Math.round(
          (originalPrice * (100 - discountPercent)) / 100,
        ),
        discountPercent,
        promotionName: promotion.name,
        startsAt: promotion.startsAt,
        endsAt: promotion.endsAt,
        restaurant: variant.menuItem.category.menu.restaurant,
      };
    });
  }
}
