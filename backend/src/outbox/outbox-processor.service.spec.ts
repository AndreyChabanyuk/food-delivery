import { ConfigService } from '@nestjs/config';
import { afterEach, describe, expect, it, jest } from '@jest/globals';
import { CatalogCacheService } from '../cache/catalog-cache.service';
import { PrismaService } from '../prisma/prisma.service';
import { OutboxProcessorService } from './outbox-processor.service';

const event = {
  id: 'outbox-event-1',
  tags: ['restaurants', 'restaurant:test-place'],
  attempts: 1,
};

type OutboxUpdate = {
  where: { id: string };
  data: {
    status?: string;
    claimedAt?: Date | null;
    processedAt?: Date;
    lastError?: string | null;
    nextAttemptAt?: Date;
  };
};

function createProcessor(responseStatus: number) {
  const queryRaw = jest
    .fn<() => Promise<(typeof event)[]>>()
    .mockResolvedValue([event]);
  const updates: OutboxUpdate[] = [];
  const update = jest.fn((args: OutboxUpdate) => {
    updates.push(args);
    return Promise.resolve({ id: args.where.id });
  });
  const prisma = {
    $transaction: jest.fn(
      async (
        callback: (tx: { $queryRaw: typeof queryRaw }) => Promise<unknown>,
      ) => callback({ $queryRaw: queryRaw }),
    ),
    outboxEvent: { update },
  } as unknown as PrismaService;
  const invalidatedTags: string[][] = [];
  const cache = {
    invalidateTags: (tags: string[]) => {
      invalidatedTags.push(tags);
      return Promise.resolve();
    },
  } as unknown as CatalogCacheService;
  const config = new ConfigService({
    NODE_ENV: 'production',
    NEXT_REVALIDATE_URL: 'https://frontend.example/internal/cache/revalidate',
    NEXT_REVALIDATE_SECRET: 'test-secret',
  });
  const fetchRequests: Array<{ url: string; init?: RequestInit }> = [];
  jest.spyOn(global, 'fetch').mockImplementation((input, init) => {
    const url =
      typeof input === 'string'
        ? input
        : input instanceof URL
          ? input.href
          : input.url;
    fetchRequests.push({ url, init });
    return Promise.resolve(new Response('{}', { status: responseStatus }));
  });

  return {
    processor: new OutboxProcessorService(prisma, cache, config),
    invalidatedTags,
    updates,
    fetchRequests,
  };
}

afterEach(() => {
  jest.restoreAllMocks();
});

describe('OutboxProcessorService', () => {
  it('invalidates Redis and Next.js tags before marking an event completed', async () => {
    const { processor, invalidatedTags, updates, fetchRequests } =
      createProcessor(200);

    await processor.processPending();

    expect(invalidatedTags).toEqual([event.tags]);
    expect(fetchRequests).toHaveLength(1);
    expect(fetchRequests[0]).toMatchObject({
      url: 'https://frontend.example/internal/cache/revalidate',
      init: expect.objectContaining({
        method: 'POST',
        headers: expect.objectContaining({
          Authorization: 'Bearer test-secret',
        }),
        body: JSON.stringify({ tags: event.tags }),
      }),
    });
    expect(updates).toContainEqual(
      expect.objectContaining({
        where: { id: event.id },
        data: expect.objectContaining({ status: 'COMPLETED' }),
      }),
    );
  });

  it('keeps an event pending with a retry time when Next.js invalidation fails', async () => {
    const { processor, updates } = createProcessor(503);

    await processor.processPending();

    expect(updates).toContainEqual(
      expect.objectContaining({
        where: { id: event.id },
        data: expect.objectContaining({
          status: 'PENDING',
          lastError: expect.stringContaining('503'),
        }),
      }),
    );
    const retryData = updates[0]?.data;
    expect(retryData?.nextAttemptAt).toBeInstanceOf(Date);
    expect(retryData?.claimedAt).toBeNull();
  });
});
