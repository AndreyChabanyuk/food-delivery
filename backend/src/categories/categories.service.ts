import { Injectable, NotFoundException } from '@nestjs/common';
import { GetCategoriesDto } from './dto/get-categories';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class CategoriesService {
  constructor(private readonly prisma: PrismaService) {}

  async getPopularCategories(query: GetCategoriesDto) {
    return this.prisma.category.findMany({
      where: { showOnHome: true },
      take: query?.limit,
      skip: query?.offset,
      orderBy: { position: 'asc' },
      select: {
        id: true,
        name: true,
        slug: true,
        image: true,
        position: true,
      },
    });
  }

  async getCategories(query: GetCategoriesDto) {
    const categories = await this.prisma.category.findMany({
      take: query?.limit,
      skip: query?.offset,
      distinct: ['name'],
      orderBy: {
        name: 'asc',
      },
      include: {
        menuCategories: {
          include: {
            menu: {
              include: {
                restaurant: true,
              },
            },
          },
        },
      },
    });
    return categories.map((category) => ({
      id: category.id,
      name: category.name,
      slug: category.slug,
      image: category.menuCategories[0]?.image,
      restaurantsCount: new Set(
        category.menuCategories.map((mc) => mc.menu.restaurantId),
      ).size,
    }));
  }

  async getCategory(slug: string) {
    const category = await this.prisma.category.findUnique({
      where: { slug },
      include: {
        menuCategories: {
          include: {
            menu: {
              include: {
                restaurant: {
                  select: {
                    id: true,
                    name: true,
                    slug: true,
                    image: true,
                    status: true,
                  },
                },
              },
            },
            items: {
              where: { isActive: true },
              include: { variants: { orderBy: { price: 'asc' } } },
            },
          },
        },
      },
    });

    if (!category) throw new NotFoundException('Категория не найдена');

    const restaurants = new Map<
      string,
      {
        id: string;
        name: string;
        slug: string;
        image: string;
        status: string;
        items: Array<{
          id: string;
          name: string;
          description: string | null;
          image: string | null;
          variants: (typeof category.menuCategories)[number]['items'][number]['variants'];
        }>;
      }
    >();

    for (const menuCategory of category.menuCategories) {
      const restaurant = menuCategory.menu.restaurant;
      const entry = restaurants.get(restaurant.id) ?? {
        ...restaurant,
        items: [],
      };
      entry.items.push(
        ...menuCategory.items.map((item) => ({
          id: item.id,
          name: item.name,
          description: item.description,
          image: item.image,
          variants: item.variants,
        })),
      );
      restaurants.set(restaurant.id, entry);
    }

    return {
      id: category.id,
      name: category.name,
      slug: category.slug,
      image: category.image,
      restaurants: [...restaurants.values()].filter(
        (restaurant) => restaurant.items.length > 0,
      ),
    };
  }
}
