import { Injectable, NotFoundException } from '@nestjs/common';
import { RestaurantStatus, TasteProfile } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { GetRestaurantsDto } from './dto/get-restaurants.dto';
import { CatalogCacheService } from '../cache/catalog-cache.service';

const catalogCacheTtlSeconds = 60;

@Injectable()
export class RestaurantsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly cache: CatalogCacheService,
  ) {}

  async searchCatalog(query: string) {
    const normalizedQuery = query.trim().toLocaleLowerCase('ru-RU');
    return this.cache.getOrLoad(
      `catalog-search:${normalizedQuery}`,
      ['catalog-search', 'restaurants', 'categories'],
      catalogCacheTtlSeconds,
      () => this.searchCatalogFromDatabase(query),
    );
  }

  private async searchCatalogFromDatabase(query: string) {
    const normalizedQuery = query
      .trim()
      .toLocaleLowerCase('ru-RU')
      .replace(/ё/g, 'е');
    const tasteProfile = this.getTasteProfile(normalizedQuery);
    const restaurantAvailability = {
      notIn: [RestaurantStatus.CLOSED, RestaurantStatus.OFFLINE],
    };

    const [restaurants, menuItems] = await Promise.all([
      this.prisma.restaurant.findMany({
        where: {
          status: restaurantAvailability,
          name: { contains: query.trim(), mode: 'insensitive' },
        },
        include: { cuisines: true },
        orderBy: { name: 'asc' },
        take: 8,
      }),
      this.prisma.menuItem.findMany({
        where: {
          isActive: true,
          category: {
            menu: { restaurant: { status: restaurantAvailability } },
          },
          ...(tasteProfile
            ? { tasteProfile }
            : { name: { contains: query.trim(), mode: 'insensitive' } }),
        },
        select: {
          id: true,
          name: true,
          description: true,
          image: true,
          tasteProfile: true,
          variants: {
            orderBy: { price: 'asc' },
            select: { id: true, name: true, price: true },
          },
          category: {
            select: {
              name: true,
              image: true,
              menu: {
                select: {
                  restaurant: { select: { name: true, slug: true } },
                },
              },
            },
          },
        },
        orderBy: { name: 'asc' },
        take: 40,
      }),
    ]);

    if (!tasteProfile) {
      menuItems.sort((left, right) => {
        const leftStartsWith = left.name
          .toLocaleLowerCase('ru-RU')
          .replace(/ё/g, 'е')
          .startsWith(normalizedQuery);
        const rightStartsWith = right.name
          .toLocaleLowerCase('ru-RU')
          .replace(/ё/g, 'е')
          .startsWith(normalizedQuery);
        return Number(rightStartsWith) - Number(leftStartsWith);
      });
    }

    return { restaurants, items: menuItems.slice(0, 24) };
  }

  private getTasteProfile(query: string): TasteProfile | null {
    if (query.includes('сладк') || query.includes('десерт')) {
      return TasteProfile.SWEET;
    }
    if (query.includes('солен') || query.includes('неслад')) {
      return TasteProfile.SAVORY;
    }
    return null;
  }

  async getRestaurants(query: GetRestaurantsDto) {
    const key = `restaurants:list:${query.status ?? '*'}:${query.limit ?? '*'}:${query.offset ?? 0}`;
    return this.cache.getOrLoad(
      key,
      ['restaurants'],
      catalogCacheTtlSeconds,
      () =>
        this.prisma.restaurant.findMany({
          take: query.limit,
          skip: query.offset,
          where: {
            status: query.status,
          },
          include: {
            cuisines: true,
          },
        }),
    );
  }

  async getRestaurant(slug: string) {
    return this.cache.getOrLoad(
      `restaurant:${slug}`,
      [`restaurant:${slug}`],
      catalogCacheTtlSeconds,
      async () => {
        const restaurant = await this.prisma.restaurant.findUnique({
          where: { slug },
          include: {
            menus: {
              include: {
                categories: {
                  orderBy: { position: 'asc' },
                  include: {
                    items: {
                      where: { isActive: true },
                      include: { variants: true },
                    },
                  },
                },
              },
            },
          },
        });
        if (!restaurant) throw new NotFoundException('Restaurant not found');
        return restaurant;
      },
    );
  }

  async getMenuItem(restaurantSlug: string, itemId: string) {
    return this.cache.getOrLoad(
      `menu-item:${restaurantSlug}:${itemId}`,
      [`restaurant:${restaurantSlug}`, `menu-item:${itemId}`],
      catalogCacheTtlSeconds,
      async () => {
        const item = await this.prisma.menuItem.findFirst({
          where: {
            id: itemId,
            isActive: true,
            category: { menu: { restaurant: { slug: restaurantSlug } } },
          },
          include: {
            category: { include: { menu: { include: { restaurant: true } } } },
            variants: { orderBy: { price: 'asc' } },
            ingredients: { orderBy: { position: 'asc' } },
          },
        });
        if (!item) throw new NotFoundException('Блюдо не найдено');
        return item;
      },
    );
  }

  async getRestaurantsByCategoryName(categorySlug: string) {
    return this.cache.getOrLoad(
      `restaurants:category:${categorySlug}`,
      ['restaurants-by-category', `category:${categorySlug}`],
      catalogCacheTtlSeconds,
      () =>
        this.prisma.restaurant.findMany({
          where: {
            menus: {
              some: {
                categories: {
                  some: {
                    category: { slug: categorySlug },
                  },
                },
              },
            },
          },
          include: { cuisines: true },
        }),
    );
  }
}
