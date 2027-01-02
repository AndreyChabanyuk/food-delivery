import { Module } from '@nestjs/common';
import { PrismaModule } from './prisma/prisma.module';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { RestaurantsModule } from './restaurants/restaurants.module';
import { ConfigModule } from '@nestjs/config';
import { PartnersModule } from './partners/partners.module';
import { CategoriesModule } from './categories/categories.module';
import { AuthModule } from './auth/auth.module';
import { PromotionsModule } from './promotions/promotions.module';
import { CollectionsModule } from './collections/collections.module';
import { OrdersModule } from './orders/orders.module';
import { OperationsModule } from './operations/operations.module';
import { GeocodingModule } from './geocoding/geocoding.module';
import { CartModule } from './cart/cart.module';
import { ChatModule } from './chat/chat.module';
import { SupportModule } from './support/support.module';
import { CatalogCacheModule } from './cache/catalog-cache.module';
import { OutboxModule } from './outbox/outbox.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
    }),
    PrismaModule,
    CatalogCacheModule,
    RestaurantsModule,
    PartnersModule,
    CategoriesModule,
    AuthModule,
    PromotionsModule,
    CollectionsModule,
    OrdersModule,
    OperationsModule,
    GeocodingModule,
    CartModule,
    ChatModule,
    SupportModule,
    OutboxModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
