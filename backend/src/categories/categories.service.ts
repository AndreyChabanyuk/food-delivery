import { Injectable } from '@nestjs/common';
import { GetCategoriesDto } from './dto/get-categories';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class CategoriesService {
  constructor(private readonly prisma: PrismaService) {}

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
}
