import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { GetRestaurantsDto } from './dto/get-restaurants.dto';

@Injectable()
export class RestaurantsService {
  constructor(private readonly prisma: PrismaService) {}

  async getRestaurants(query: GetRestaurantsDto) {
    return this.prisma.restaurant.findMany({
      take: query.limit,
      skip: query.offset,
      where: {
        status: query.status,
      },
      include: {
        cuisines: true,
      },
    });
  }

  async getRestaurant(slug: string) {
    const restaurant = await this.prisma.restaurant.findUnique({
      where: {
        slug,
      },
      include: {
        menus: {
          include: {
            categories: {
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
    if (!restaurant) {
      throw new NotFoundException('Restaurant not found');
    }
    return restaurant;
  }

  async getMenuItem(restaurantSlug: string, itemId: string) {
    const item = await this.prisma.menuItem.findFirst({
      where: {
        id: itemId,
        isActive: true,
        category: { menu: { restaurant: { slug: restaurantSlug } } },
      },
      include: {
        category: { include: { menu: { include: { restaurant: true } } } },
        variants: { orderBy: { price: 'asc' } },
      },
    });
    if (!item) throw new NotFoundException('Блюдо не найдено');
    return item;
  }

  async getRestaurantsByCategoryName(categorySlug: string) {
    return this.prisma.restaurant.findMany({
      where: {
        menus: {
          some: {
            categories: {
              some: {
                category: {
                  slug: categorySlug,
                },
              },
            },
          },
        },
      },
      include: {
        cuisines: true,
      },
    });
  }
}
