CREATE TYPE "OrderNotificationType" AS ENUM (
    'ORDER_ACCEPTED',
    'ORDER_PREPARING',
    'ORDER_READY',
    'ORDER_CANCELLED',
    'COURIER_ACCEPTED',
    'ORDER_PICKED_UP',
    'ORDER_DELIVERED'
);

ALTER TABLE "Courier"
    ADD COLUMN "rating" DOUBLE PRECISION,
    ADD COLUMN "ratingCount" INTEGER NOT NULL DEFAULT 0;

ALTER TABLE "Review"
    ALTER COLUMN "text" DROP NOT NULL,
    ADD COLUMN "orderId" TEXT;

DROP INDEX "Review_userId_restaurantId_key";
CREATE UNIQUE INDEX "Review_orderId_key" ON "Review"("orderId");
CREATE INDEX "Review_restaurantId_createdAt_idx" ON "Review"("restaurantId", "createdAt");

CREATE TABLE "CourierReview" (
    "id" TEXT NOT NULL,
    "deliveryId" TEXT NOT NULL,
    "courierId" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "rating" INTEGER NOT NULL,
    "text" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "CourierReview_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "OrderNotification" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "orderGroupId" TEXT NOT NULL,
    "orderId" TEXT NOT NULL,
    "deliveryId" TEXT,
    "type" "OrderNotificationType" NOT NULL,
    "eventKey" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "readAt" TIMESTAMP(3),
    CONSTRAINT "OrderNotification_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "CourierReview_deliveryId_key" ON "CourierReview"("deliveryId");
CREATE INDEX "CourierReview_courierId_createdAt_idx" ON "CourierReview"("courierId", "createdAt");
CREATE UNIQUE INDEX "OrderNotification_eventKey_key" ON "OrderNotification"("eventKey");
CREATE INDEX "OrderNotification_userId_readAt_createdAt_idx" ON "OrderNotification"("userId", "readAt", "createdAt");

ALTER TABLE "Review" ADD CONSTRAINT "Review_orderId_fkey"
    FOREIGN KEY ("orderId") REFERENCES "Order"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "CourierReview" ADD CONSTRAINT "CourierReview_deliveryId_fkey"
    FOREIGN KEY ("deliveryId") REFERENCES "Delivery"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "CourierReview" ADD CONSTRAINT "CourierReview_courierId_fkey"
    FOREIGN KEY ("courierId") REFERENCES "Courier"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "CourierReview" ADD CONSTRAINT "CourierReview_userId_fkey"
    FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "OrderNotification" ADD CONSTRAINT "OrderNotification_userId_fkey"
    FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "OrderNotification" ADD CONSTRAINT "OrderNotification_orderGroupId_fkey"
    FOREIGN KEY ("orderGroupId") REFERENCES "OrderGroup"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "OrderNotification" ADD CONSTRAINT "OrderNotification_orderId_fkey"
    FOREIGN KEY ("orderId") REFERENCES "Order"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "OrderNotification" ADD CONSTRAINT "OrderNotification_deliveryId_fkey"
    FOREIGN KEY ("deliveryId") REFERENCES "Delivery"("id") ON DELETE CASCADE ON UPDATE CASCADE;
