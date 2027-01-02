import {
  Injectable,
  Logger,
  OnModuleDestroy,
  OnModuleInit,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PrismaService } from '../prisma/prisma.service';
import { CatalogCacheService } from '../cache/catalog-cache.service';

type ClaimedOutboxEvent = {
  id: string;
  tags: string[];
  attempts: number;
};

@Injectable()
export class OutboxProcessorService implements OnModuleInit, OnModuleDestroy {
  private readonly logger = new Logger(OutboxProcessorService.name);
  private timer: NodeJS.Timeout | undefined;
  private processing = false;

  constructor(
    private readonly prisma: PrismaService,
    private readonly cache: CatalogCacheService,
    private readonly config: ConfigService,
  ) {}

  onModuleInit() {
    if (this.config.get<string>('NODE_ENV') === 'test') return;

    this.timer = setInterval(() => void this.processPending(), 1_000);
    this.timer.unref();
    void this.processPending();
  }

  onModuleDestroy() {
    if (this.timer) clearInterval(this.timer);
  }

  async processPending() {
    if (this.processing) return;
    this.processing = true;
    try {
      const events = await this.claimBatch();
      for (const event of events) await this.processEvent(event);
    } catch (error) {
      this.logger.error(
        `Could not process catalog outbox: ${this.errorMessage(error)}`,
      );
    } finally {
      this.processing = false;
    }
  }

  private async claimBatch(): Promise<ClaimedOutboxEvent[]> {
    return this.prisma.$transaction(
      (tx) =>
        tx.$queryRaw<ClaimedOutboxEvent[]>`
        WITH candidates AS (
          SELECT "id"
          FROM "OutboxEvent"
          WHERE (
            "status" = 'PENDING'::"OutboxStatus"
            AND "nextAttemptAt" <= NOW()
          ) OR (
            "status" = 'PROCESSING'::"OutboxStatus"
            AND "claimedAt" < NOW() - INTERVAL '30 seconds'
          )
          ORDER BY "createdAt" ASC
          FOR UPDATE SKIP LOCKED
          LIMIT 10
        )
        UPDATE "OutboxEvent" AS event
        SET
          "status" = 'PROCESSING'::"OutboxStatus",
          "claimedAt" = NOW(),
          "attempts" = event."attempts" + 1
        FROM candidates
        WHERE event."id" = candidates."id"
        RETURNING event."id", event."tags", event."attempts"
      `,
    );
  }

  private async processEvent(event: ClaimedOutboxEvent) {
    try {
      await this.cache.invalidateTags(event.tags);
      await this.revalidateNext(event.tags);
      await this.prisma.outboxEvent.update({
        where: { id: event.id },
        data: {
          status: 'COMPLETED',
          claimedAt: null,
          processedAt: new Date(),
          lastError: null,
        },
      });
    } catch (error) {
      const delaySeconds = Math.min(300, 2 ** Math.min(event.attempts, 8));
      const message = this.errorMessage(error).slice(0, 2_000);
      await this.prisma.outboxEvent.update({
        where: { id: event.id },
        data: {
          status: 'PENDING',
          claimedAt: null,
          nextAttemptAt: new Date(Date.now() + delaySeconds * 1_000),
          lastError: message,
        },
      });
      this.logger.error(
        `Catalog invalidation ${event.id} failed on attempt ${event.attempts}; retry in ${delaySeconds}s: ${message}`,
      );
    }
  }

  private async revalidateNext(tags: string[]) {
    const url = this.config.get<string>('NEXT_REVALIDATE_URL');
    const secret = this.config.get<string>('NEXT_REVALIDATE_SECRET');
    if (!url || !secret) {
      if (this.config.get<string>('NODE_ENV') === 'production') {
        throw new Error(
          'NEXT_REVALIDATE_URL and NEXT_REVALIDATE_SECRET are required in production',
        );
      }
      return;
    }

    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${secret}`,
      },
      body: JSON.stringify({ tags }),
      signal: AbortSignal.timeout(5_000),
    });
    if (!response.ok) {
      throw new Error(
        `Next.js revalidation endpoint returned ${response.status}`,
      );
    }
  }

  private errorMessage(error: unknown) {
    return error instanceof Error ? error.message : String(error);
  }
}
