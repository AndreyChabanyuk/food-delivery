import { Controller, Get, Query, Param } from '@nestjs/common';
import { RestaurantsService } from './restaurants.service';
import { GetRestaurantsDto } from './dto/get-restaurants.dto';
import { SearchCatalogDto } from './dto/search-catalog.dto';

@Controller('restaurants')
export class RestaurantsController {
  constructor(private readonly restaurantsService: RestaurantsService) {}
  @Get()
  getRestaurants(@Query() query: GetRestaurantsDto) {
    return this.restaurantsService.getRestaurants(query);
  }
  @Get('search')
  searchCatalog(@Query() query: SearchCatalogDto) {
    return this.restaurantsService.searchCatalog(query.q);
  }
  @Get('category/:slug')
  getRestaurantsByCategoryName(@Param('slug') categorySlug: string) {
    return this.restaurantsService.getRestaurantsByCategoryName(categorySlug);
  }
  @Get(':slug/menu-items/:itemId')
  getMenuItem(@Param('slug') slug: string, @Param('itemId') itemId: string) {
    return this.restaurantsService.getMenuItem(slug, itemId);
  }
  @Get(':slug')
  getRestaurant(@Param('slug') slug: string) {
    return this.restaurantsService.getRestaurant(slug);
  }
}
