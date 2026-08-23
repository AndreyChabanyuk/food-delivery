import { Body, Controller, Post } from '@nestjs/common';
import { CreatePartnerDto } from './dto/post-partner';
import { PartnersService } from './partners.service';

@Controller('partner')
export class PartnersController {
  constructor(private readonly partnersService: PartnersService) {}
  @Post()
  createPartner(@Body() body: CreatePartnerDto) {
    return this.partnersService.createPartner(body);
  }
}
