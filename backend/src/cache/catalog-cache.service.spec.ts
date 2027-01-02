import { ConfigService } from '@nestjs/config';
import { describe, expect, it, jest } from '@jest/globals';
import { CatalogCacheService } from './catalog-cache.service';

describe('CatalogCacheService', () => {
  it('uses the database loader when Redis is not configured', async () => {
    const cache = new CatalogCacheService(new ConfigService({}));
    const load = jest
      .fn<() => Promise<{ source: string }>>()
      .mockResolvedValue({ source: 'postgres' });

    await expect(
      cache.getOrLoad('restaurant:one', ['restaurant:one'], 60, load),
    ).resolves.toEqual({ source: 'postgres' });
    expect(load).toHaveBeenCalledTimes(1);
    expect(cache.isRedisReady()).toBe(false);
  });
});
