CREATE TYPE "OrderPaymentMethod" AS ENUM ('CASH', 'CARD_ON_DELIVERY', 'ONLINE');
CREATE TYPE "OrderPaymentStatus" AS ENUM ('NOT_REQUIRED', 'PENDING', 'PAID', 'FAILED');

CREATE TABLE "OrderGroup" (
    "id" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "customerName" TEXT NOT NULL,
    "phone" TEXT NOT NULL,
    "street" TEXT NOT NULL,
    "house" TEXT NOT NULL,
    "apartment" TEXT,
    "entrance" TEXT,
    "comment" TEXT,
    "itemsTotal" INTEGER NOT NULL,
    "deliveryFee" INTEGER NOT NULL,
    "totalPrice" INTEGER NOT NULL,
    "deliveryMinMinutes" INTEGER NOT NULL,
    "deliveryMaxMinutes" INTEGER NOT NULL,
    "paymentMethod" "OrderPaymentMethod" NOT NULL,
    "paymentStatus" "OrderPaymentStatus" NOT NULL DEFAULT 'NOT_REQUIRED',
    "paymentProviderId" TEXT,
    "paymentConfirmationUrl" TEXT,
    "idempotencyKey" TEXT NOT NULL,
    "userId" TEXT,
    CONSTRAINT "OrderGroup_pkey" PRIMARY KEY ("id")
);

ALTER TABLE "Order" ADD COLUMN "orderGroupId" TEXT;
ALTER TABLE "Order" ALTER COLUMN "userId" DROP NOT NULL;
ALTER TABLE "Order" DROP CONSTRAINT "Order_userId_fkey";

CREATE UNIQUE INDEX "OrderGroup_paymentProviderId_key" ON "OrderGroup"("paymentProviderId");
CREATE UNIQUE INDEX "OrderGroup_idempotencyKey_key" ON "OrderGroup"("idempotencyKey");
CREATE INDEX "OrderGroup_userId_createdAt_idx" ON "OrderGroup"("userId", "createdAt");
CREATE INDEX "Order_orderGroupId_idx" ON "Order"("orderGroupId");

ALTER TABLE "OrderGroup" ADD CONSTRAINT "OrderGroup_userId_fkey"
    FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "Order" ADD CONSTRAINT "Order_orderGroupId_fkey"
    FOREIGN KEY ("orderGroupId") REFERENCES "OrderGroup"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "Order" ADD CONSTRAINT "Order_userId_fkey"
    FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;
