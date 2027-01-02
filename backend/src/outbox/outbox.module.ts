import { Module } from '@nestjs/common';
import { CatalogCacheModule } from '../cache/catalog-cache.module';
import { OutboxProcessorService } from './outbox-processor.service';

@Module({
  imports: [CatalogCacheModule],
  providers: [OutboxProcessorService],
})
export class OutboxModule {}
