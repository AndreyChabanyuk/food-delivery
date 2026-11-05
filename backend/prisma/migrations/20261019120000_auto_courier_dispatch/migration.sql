ALTER TABLE "Restaurant"
  ADD COLUMN "latitude" DOUBLE PRECISION,
  ADD COLUMN "longitude" DOUBLE PRECISION;

ALTER TABLE "Courier"
  ADD COLUMN "isOnline" BOOLEAN NOT NULL DEFAULT false,
  ADD COLUMN "latitude" DOUBLE PRECISION,
  ADD COLUMN "longitude" DOUBLE PRECISION,
  ADD COLUMN "locationUpdatedAt" TIMESTAMP(3);

CREATE TYPE "CourierOfferStatus" AS ENUM ('PENDING', 'ACCEPTED', 'DECLINED', 'EXPIRED');

CREATE TABLE "CourierOffer" (
  "id" TEXT NOT NULL,
  "deliveryId" TEXT NOT NULL,
  "courierId" TEXT NOT NULL,
  "status" "CourierOfferStatus" NOT NULL DEFAULT 'PENDING',
  "offeredAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "respondedAt" TIMESTAMP(3),
  CONSTRAINT "CourierOffer_pkey" PRIMARY KEY ("id")
);

CREATE INDEX "CourierOffer_deliveryId_status_idx" ON "CourierOffer"("deliveryId", "status");
CREATE INDEX "CourierOffer_courierId_status_idx" ON "CourierOffer"("courierId", "status");

ALTER TABLE "CourierOffer"
  ADD CONSTRAINT "CourierOffer_deliveryId_fkey"
    FOREIGN KEY ("deliveryId") REFERENCES "Delivery"("id") ON DELETE CASCADE ON UPDATE CASCADE,
  ADD CONSTRAINT "CourierOffer_courierId_fkey"
    FOREIGN KEY ("courierId") REFERENCES "Courier"("id") ON DELETE CASCADE ON UPDATE CASCADE;
