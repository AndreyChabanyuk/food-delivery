CREATE TYPE "KitchenIssueStatus" AS ENUM ('OPEN', 'RESOLVED');

CREATE TYPE "KitchenIssueResolution" AS ENUM ('CONTINUE', 'CANCEL');

CREATE TABLE "KitchenIssue" (
    "id" TEXT NOT NULL,
    "orderId" TEXT NOT NULL,
    "reportedById" TEXT,
    "resolvedById" TEXT,
    "reason" TEXT NOT NULL,
    "status" "KitchenIssueStatus" NOT NULL DEFAULT 'OPEN',
    "resolution" "KitchenIssueResolution",
    "resolutionNote" TEXT,
    "openOrderId" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "resolvedAt" TIMESTAMP(3),

    CONSTRAINT "KitchenIssue_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "KitchenIssue_openOrderId_key" ON "KitchenIssue"("openOrderId");

CREATE INDEX "KitchenIssue_orderId_createdAt_idx" ON "KitchenIssue"("orderId", "createdAt");

ALTER TABLE "KitchenIssue"
ADD CONSTRAINT "KitchenIssue_orderId_fkey"
FOREIGN KEY ("orderId") REFERENCES "Order"("id") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "KitchenIssue"
ADD CONSTRAINT "KitchenIssue_reportedById_fkey"
FOREIGN KEY ("reportedById") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

ALTER TABLE "KitchenIssue"
ADD CONSTRAINT "KitchenIssue_resolvedById_fkey"
FOREIGN KEY ("resolvedById") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;
