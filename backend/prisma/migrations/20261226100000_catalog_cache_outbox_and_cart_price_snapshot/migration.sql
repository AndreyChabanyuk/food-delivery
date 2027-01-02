CREATE TYPE "OutboxStatus" AS ENUM ('PENDING', 'PROCESSING', 'COMPLETED');

ALTER TABLE "CartItem"
ADD COLUMN "priceSnapshot" INTEGER NOT NULL DEFAULT 0;

UPDATE "CartItem" AS cart_item
SET "priceSnapshot" = variant."price"
FROM "MenuItemVariant" AS variant
WHERE variant."id" = cart_item."variantId";

CREATE TABLE "OutboxEvent" (
  "id" TEXT NOT NULL,
  "eventType" TEXT NOT NULL,
  "tags" TEXT[] NOT NULL,
  "status" "OutboxStatus" NOT NULL DEFAULT 'PENDING',
  "attempts" INTEGER NOT NULL DEFAULT 0,
  "nextAttemptAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "claimedAt" TIMESTAMP(3),
  "lastError" TEXT,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "processedAt" TIMESTAMP(3),
  CONSTRAINT "OutboxEvent_pkey" PRIMARY KEY ("id")
);

CREATE INDEX "OutboxEvent_status_nextAttemptAt_createdAt_idx"
ON "OutboxEvent"("status", "nextAttemptAt", "createdAt");
