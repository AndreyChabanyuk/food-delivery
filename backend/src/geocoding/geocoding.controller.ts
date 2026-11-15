import { Body, Controller, Post } from '@nestjs/common';
import { GeocodeAddressDto } from './geocoding.dto';
import { GeocodingService } from './geocoding.service';

@Controller('location')
export class GeocodingController {
  constructor(private readonly geocoding: GeocodingService) {}

  @Post('geocode')
  geocode(@Body() body: GeocodeAddressDto) {
    return this.geocoding.geocode(body);
  }
}
