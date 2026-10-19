import { Controller, Get, Param } from '@nestjs/common';
import { CollectionsService } from './collections.service';

@Controller('collections')
export class CollectionsController {
  constructor(private readonly collectionsService: CollectionsService) {}

  @Get('featured')
  getFeatured() {
    return this.collectionsService.getFeatured();
  }

  @Get(':slug')
  getBySlug(@Param('slug') slug: string) {
    return this.collectionsService.getBySlug(slug);
  }
}
