import { Controller, Get, Param, Query } from '@nestjs/common';
import { GetCategoriesDto } from './dto/get-categories';
import { CategoriesService } from './categories.service';

@Controller('categories')
export class CategoriesController {
  constructor(private readonly categoriesService: CategoriesService) {}

  @Get('popular')
  getPopularCategories(@Query() query: GetCategoriesDto) {
    return this.categoriesService.getPopularCategories(query);
  }

  @Get(':slug')
  getCategory(@Param('slug') slug: string) {
    return this.categoriesService.getCategory(slug);
  }

  @Get()
  getCategories(@Query() query: GetCategoriesDto) {
    return this.categoriesService.getCategories(query);
  }
}
