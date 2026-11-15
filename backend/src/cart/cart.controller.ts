import { Body, Controller, Get, Headers, Put, Post } from '@nestjs/common';
import { AuthService } from '../auth/auth.service';
import { requireSessionUser } from '../operations/session-auth';
import { CartDto } from './dto/cart.dto';
import { CartService } from './cart.service';

@Controller('cart')
export class CartController {
  constructor(
    private readonly cart: CartService,
    private readonly auth: AuthService,
  ) {}

  @Get()
  async get(@Headers('cookie') cookie?: string) {
    const user = await requireSessionUser(this.auth, cookie);
    return this.cart.get(user.id);
  }

  @Post('merge')
  async merge(
    @Headers('cookie') cookie: string | undefined,
    @Body() body: CartDto,
  ) {
    const user = await requireSessionUser(this.auth, cookie);
    return this.cart.merge(user.id, body);
  }

  @Put()
  async replace(
    @Headers('cookie') cookie: string | undefined,
    @Body() body: CartDto,
  ) {
    const user = await requireSessionUser(this.auth, cookie);
    return this.cart.replace(user.id, body);
  }
}
