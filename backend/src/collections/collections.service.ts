import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { Prisma } from '@prisma/client';
@Injectable()
export class CollectionsService {
  constructor(private readonly prisma: PrismaService) {}

  async getFeatured() {
    const collections = await this.prisma.orderCollection.findMany({
      where: {
        isActive: true,
        OR: [
          {
            offers: {
              some: {
                restaurant: { status: 'OPEN' },
                items: { some: { variant: { menuItem: { isActive: true } } } },
              },
            },
          },
          {
            restaurant: { status: 'OPEN' },
            items: { some: { variant: { menuItem: { isActive: true } } } },
          },
        ],
      },
      orderBy: { position: 'asc' },
      include: this.collectionInclude,
    });

    return collections.map((collection) => this.toResponse(collection));
  }

  async getBySlug(slug: string) {
    const collection = await this.prisma.orderCollection.findFirst({
      where: {
        slug,
        isActive: true,
        OR: [
          {
            offers: {
              some: {
                restaurant: { status: 'OPEN' },
                items: { some: { variant: { menuItem: { isActive: true } } } },
              },
            },
          },
          { restaurant: { status: 'OPEN' } },
        ],
      },
      include: this.collectionInclude,
    });

    if (!collection) {
      throw new NotFoundException('Подборка не найдена');
    }

    return this.toResponse(collection);
  }

  private readonly collectionInclude = {
    restaurant: {
      select: { id: true, name: true, slug: true, image: true },
    },
    items: {
      where: { variant: { menuItem: { isActive: true } } },
      orderBy: { position: 'asc' as const },
      include: {
        variant: {
          include: {
            menuItem: {
              select: {
                id: true,
                name: true,
                image: true,
                catalogVersion: true,
              },
            },
          },
        },
      },
    },
    offers: {
      where: {
        restaurant: { status: 'OPEN' },
        items: { some: { variant: { menuItem: { isActive: true } } } },
      },
      orderBy: { position: 'asc' as const },
      include: {
        restaurant: {
          select: { id: true, name: true, slug: true, image: true },
        },
        items: {
          where: { variant: { menuItem: { isActive: true } } },
          orderBy: { position: 'asc' as const },
          include: {
            variant: {
              include: {
                menuItem: {
                  select: {
                    id: true,
                    name: true,
                    image: true,
                    catalogVersion: true,
                  },
                },
              },
            },
          },
        },
      },
    },
  } satisfies Prisma.OrderCollectionInclude;

  private toResponse(collection: {
    id: string;
    slug: string;
    title: string;
    description: string;
    budget: number;
    icon: string;
    coverImage: string | null;
    proteinPer100g: number | null;
    fatPer100g: number | null;
    carbsPer100g: number | null;
    caloriesPer100g: number | null;
    proteinPerServing: number | null;
    fatPerServing: number | null;
    carbsPerServing: number | null;
    caloriesPerServing: number | null;
    position: number;
    restaurant: { id: string; name: string; slug: string; image: string };
    items: {
      id: string;
      quantity: number;
      position: number;
      variant: {
        id: string;
        name: string;
        price: number;
        menuItem: {
          id: string;
          name: string;
          image: string | null;
          catalogVersion: number;
        };
      };
    }[];
    offers: {
      id: string;
      position: number;
      restaurant: { id: string; name: string; slug: string; image: string };
      items: {
        id: string;
        quantity: number;
        position: number;
        variant: {
          id: string;
          name: string;
          price: number;
          menuItem: {
            id: string;
            name: string;
            image: string | null;
            catalogVersion: number;
          };
        };
      }[];
    }[];
  }) {
    const hasNutrition =
      collection.proteinPer100g !== null &&
      collection.fatPer100g !== null &&
      collection.carbsPer100g !== null &&
      collection.caloriesPer100g !== null &&
      collection.proteinPerServing !== null &&
      collection.fatPerServing !== null &&
      collection.carbsPerServing !== null &&
      collection.caloriesPerServing !== null;

    const mapItems = (sourceItems: typeof collection.items) =>
      sourceItems.map((item) => ({
        id: item.id,
        variantId: item.variant.id,
        name: item.variant.menuItem.name,
        variantName: item.variant.name,
        image: item.variant.menuItem.image,
        catalogVersion: item.variant.menuItem.catalogVersion,
        quantity: item.quantity,
        unitPrice: item.variant.price,
        lineTotal: item.variant.price * item.quantity,
      }));

    const items = mapItems(collection.items);
    const offers = collection.offers.map((offer) => {
      const offerItems = mapItems(offer.items);
      return {
        id: offer.id,
        position: offer.position,
        restaurant: offer.restaurant,
        items: offerItems,
        totalPrice: offerItems.reduce((sum, item) => sum + item.lineTotal, 0),
      };
    });

    return {
      id: collection.id,
      slug: collection.slug,
      title: collection.title,
      description: collection.description,
      budget: collection.budget,
      totalPrice: items.reduce((sum, item) => sum + item.lineTotal, 0),
      icon: collection.icon,
      coverImage: collection.coverImage,
      nutrition: hasNutrition
        ? {
            per100g: {
              protein: collection.proteinPer100g ?? 0,
              fat: collection.fatPer100g ?? 0,
              carbs: collection.carbsPer100g ?? 0,
              calories: collection.caloriesPer100g ?? 0,
            },
            perServing: {
              protein: collection.proteinPerServing ?? 0,
              fat: collection.fatPerServing ?? 0,
              carbs: collection.carbsPerServing ?? 0,
              calories: collection.caloriesPerServing ?? 0,
            },
          }
        : null,
      position: collection.position,
      restaurant: collection.restaurant,
      items,
      offers,
    };
  }
}
