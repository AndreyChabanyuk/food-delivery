import { Injectable, NotFoundException } from '@nestjs/common';
import { CreatePartnerDto } from './dto/post-partner';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class PartnersService {
  constructor(private readonly prisma: PrismaService) {}

  async createPartner(body: CreatePartnerDto) {
    const existing = await this.prisma.partnerRequest.create({
      data: { ...body, phone: `+7${body.phone}` },
    });
    console.log(existing);
    if (!existing) {
      throw new NotFoundException('Partner not created');
    }
    return existing;
  }
}
