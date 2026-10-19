CREATE TABLE "OrderCollectionOffer" (
    "id" TEXT NOT NULL,
    "collectionId" TEXT NOT NULL,
    "restaurantId" TEXT NOT NULL,
    "position" INTEGER NOT NULL DEFAULT 0,
    CONSTRAINT "OrderCollectionOffer_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "OrderCollectionOfferItem" (
    "id" TEXT NOT NULL,
    "offerId" TEXT NOT NULL,
    "variantId" TEXT NOT NULL,
    "quantity" INTEGER NOT NULL DEFAULT 1,
    "position" INTEGER NOT NULL DEFAULT 0,
    CONSTRAINT "OrderCollectionOfferItem_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "OrderCollectionOffer_collectionId_restaurantId_key"
    ON "OrderCollectionOffer"("collectionId", "restaurantId");
CREATE INDEX "OrderCollectionOffer_collectionId_position_idx"
    ON "OrderCollectionOffer"("collectionId", "position");
CREATE INDEX "OrderCollectionOffer_restaurantId_idx"
    ON "OrderCollectionOffer"("restaurantId");

CREATE UNIQUE INDEX "OrderCollectionOfferItem_offerId_variantId_key"
    ON "OrderCollectionOfferItem"("offerId", "variantId");
CREATE INDEX "OrderCollectionOfferItem_offerId_position_idx"
    ON "OrderCollectionOfferItem"("offerId", "position");
CREATE INDEX "OrderCollectionOfferItem_variantId_idx"
    ON "OrderCollectionOfferItem"("variantId");

ALTER TABLE "OrderCollectionOffer"
    ADD CONSTRAINT "OrderCollectionOffer_collectionId_fkey"
    FOREIGN KEY ("collectionId") REFERENCES "OrderCollection"("id")
    ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "OrderCollectionOffer"
    ADD CONSTRAINT "OrderCollectionOffer_restaurantId_fkey"
    FOREIGN KEY ("restaurantId") REFERENCES "Restaurant"("id")
    ON DELETE RESTRICT ON UPDATE CASCADE;

ALTER TABLE "OrderCollectionOfferItem"
    ADD CONSTRAINT "OrderCollectionOfferItem_offerId_fkey"
    FOREIGN KEY ("offerId") REFERENCES "OrderCollectionOffer"("id")
    ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "OrderCollectionOfferItem"
    ADD CONSTRAINT "OrderCollectionOfferItem_variantId_fkey"
    FOREIGN KEY ("variantId") REFERENCES "MenuItemVariant"("id")
    ON DELETE RESTRICT ON UPDATE CASCADE;
