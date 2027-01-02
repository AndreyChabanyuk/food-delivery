import {
  Injectable,
  Logger,
  OnModuleDestroy,
  OnModuleInit,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { createClient } from 'redis';

const writeIfVersionsMatch = `
for index = 2, #KEYS do
  local expected = ARGV[index - 1]
  local current = redis.call('GET', KEYS[index]) or '0'
  if current ~= expected then
    return 0
  end
end
redis.call('SET', KEYS[1], ARGV[#KEYS], 'EX', ARGV[#KEYS + 1])
return 1
`;

@Injectable()
export class CatalogCacheService implements OnModuleInit, OnModuleDestroy {
  private readonly logger = new Logger(CatalogCacheService.name);
  private readonly client: ReturnType<typeof createClient> | null;

  constructor(config: ConfigService) {
    const url = config.get<string>('REDIS_URL');
    this.client = url
      ? createClient({
          url,
          socket: {
            connectTimeout: 1_000,
            reconnectStrategy: (retries) => Math.min(retries * 250, 5_000),
          },
        })
      : null;
  }

  onModuleInit() {
    if (!this.client) {
      this.logger.warn(
        'REDIS_URL is not configured; catalog cache is disabled',
      );
      return;
    }

    this.client.on('error', (error: Error) => {
      this.logger.error(`Redis connection error: ${error.message}`);
    });
    void this.client.connect().catch((error: unknown) => {
      this.logger.error(
        `Redis initial connection failed: ${this.errorMessage(error)}`,
      );
    });
  }

  async onModuleDestroy() {
    if (this.client?.isOpen) await this.client.quit().catch(() => undefined);
  }

  isRedisReady() {
    return this.getReadyClient() !== null;
  }

  async getOrLoad<T>(
    key: string,
    tags: string[],
    ttlSeconds: number,
    load: () => Promise<T>,
  ): Promise<T> {
    const client = this.getReadyClient();
    if (!client || tags.length === 0) return load();

    const uniqueTags = [...new Set(tags)];
    const versionKeys = uniqueTags.map((tag) => this.versionKey(tag));

    for (let attempt = 0; attempt < 3; attempt += 1) {
      let versions: string[];
      try {
        versions = (await client.mGet(versionKeys)).map(
          (version) => version ?? '0',
        );
      } catch (error) {
        this.logRedisFailure('read cache versions', error);
        return load();
      }

      const dataKey = this.dataKey(key, uniqueTags, versions);
      try {
        const cached = await client.get(dataKey);
        const latestVersions = (await client.mGet(versionKeys)).map(
          (version) => version ?? '0',
        );
        if (!this.sameVersions(versions, latestVersions)) continue;

        if (cached !== null) {
          try {
            return JSON.parse(cached) as T;
          } catch (error) {
            this.logger.warn(
              `Ignoring invalid Redis value for ${key}: ${this.errorMessage(error)}`,
            );
            await client.del(dataKey).catch(() => undefined);
          }
        }
      } catch (error) {
        this.logRedisFailure('read catalog cache', error);
        return load();
      }

      const value = await load();
      try {
        const result = await client.eval(writeIfVersionsMatch, {
          keys: [dataKey, ...versionKeys],
          arguments: [...versions, JSON.stringify(value), String(ttlSeconds)],
        });
        if (Number(result) === 1) return value;
      } catch (error) {
        this.logRedisFailure('write catalog cache', error);
        return value;
      }
    }

    return load();
  }

  async invalidateTags(tags: string[]) {
    const uniqueTags = [...new Set(tags)];
    if (uniqueTags.length === 0 || !this.client) return;

    const client = this.getReadyClient();
    if (!client)
      throw new Error('Redis is not ready to invalidate catalog cache');

    try {
      const transaction = client.multi();
      for (const tag of uniqueTags) transaction.incr(this.versionKey(tag));
      await transaction.exec();
    } catch (error) {
      this.logRedisFailure('invalidate catalog cache', error);
      throw error;
    }
  }

  private getReadyClient() {
    return this.client?.isReady ? this.client : null;
  }

  private versionKey(tag: string) {
    return `catalog:tag-version:${tag}`;
  }

  private dataKey(key: string, tags: string[], versions: string[]) {
    const versionToken = tags
      .map((tag, index) => `${tag}=${versions[index]}`)
      .join('&');
    return `catalog:data:${key}:${versionToken}`;
  }

  private sameVersions(left: string[], right: string[]) {
    return (
      left.length === right.length &&
      left.every((value, index) => value === right[index])
    );
  }

  private logRedisFailure(operation: string, error: unknown) {
    this.logger.error(
      `Redis failed to ${operation}: ${this.errorMessage(error)}`,
    );
  }

  private errorMessage(error: unknown) {
    return error instanceof Error ? error.message : String(error);
  }
}
