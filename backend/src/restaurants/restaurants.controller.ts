import { Controller, Get, Query, Param } from '@nestjs/common';
import { RestaurantsService } from './restaurants.service';
import { GetRestaurantsDto } from './dto/get-restaurants.dto';

@Controller('restaurants')
export class RestaurantsController {
  constructor(private readonly restaurantsService: RestaurantsService) {}
  @Get()
  getRestaurants(@Query() query: GetRestaurantsDto) {
    return this.restaurantsService.getRestaurants(query);
  }
  @Get('category/:slug')
  getRestaurantsByCategoryName(@Param('slug') categorySlug: string) {
    return this.restaurantsService.getRestaurantsByCategoryName(categorySlug);
  }
  @Get(':id')
  getRestaurant(@Param('id') id: string) {
    return this.restaurantsService.getRestaurant(id);
  }
}
