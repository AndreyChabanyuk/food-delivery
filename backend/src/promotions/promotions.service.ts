import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class PromotionsService {
  constructor(private readonly prisma: PrismaService) {}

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
