CREATE TABLE "Promotion" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "startsAt" TIMESTAMP(3) NOT NULL,
    "endsAt" TIMESTAMP(3) NOT NULL,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "Promotion_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "PromotionItem" (
    "id" TEXT NOT NULL,
    "promotionId" TEXT NOT NULL,
    "variantId" TEXT NOT NULL,
    "discountPercent" INTEGER NOT NULL,
    "position" INTEGER NOT NULL DEFAULT 0,
    CONSTRAINT "PromotionItem_pkey" PRIMARY KEY ("id")
);

CREATE INDEX "Promotion_isActive_startsAt_endsAt_idx"
ON "Promotion"("isActive", "startsAt", "endsAt");

CREATE UNIQUE INDEX "PromotionItem_promotionId_variantId_key"
ON "PromotionItem"("promotionId", "variantId");

CREATE INDEX "PromotionItem_variantId_idx" ON "PromotionItem"("variantId");
CREATE INDEX "PromotionItem_promotionId_position_idx"
ON "PromotionItem"("promotionId", "position");

ALTER TABLE "PromotionItem"
ADD CONSTRAINT "PromotionItem_promotionId_fkey"
FOREIGN KEY ("promotionId") REFERENCES "Promotion"("id")
ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "PromotionItem"
ADD CONSTRAINT "PromotionItem_variantId_fkey"
FOREIGN KEY ("variantId") REFERENCES "MenuItemVariant"("id")
ON DELETE RESTRICT ON UPDATE CASCADE;
