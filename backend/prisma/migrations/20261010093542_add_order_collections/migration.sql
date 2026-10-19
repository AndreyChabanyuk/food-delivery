-- CreateTable
CREATE TABLE "OrderCollection" (
    "id" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "budget" INTEGER NOT NULL,
    "icon" TEXT NOT NULL,
    "coverImage" TEXT,
    "position" INTEGER NOT NULL DEFAULT 0,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "restaurantId" TEXT NOT NULL,

    CONSTRAINT "OrderCollection_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "OrderCollectionItem" (
    "id" TEXT NOT NULL,
    "collectionId" TEXT NOT NULL,
    "variantId" TEXT NOT NULL,
    "quantity" INTEGER NOT NULL DEFAULT 1,
    "position" INTEGER NOT NULL DEFAULT 0,

    CONSTRAINT "OrderCollectionItem_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "OrderCollection_slug_key" ON "OrderCollection"("slug");

-- CreateIndex
CREATE INDEX "OrderCollection_isActive_position_idx" ON "OrderCollection"("isActive", "position");

-- CreateIndex
CREATE INDEX "OrderCollection_restaurantId_idx" ON "OrderCollection"("restaurantId");

-- CreateIndex
CREATE INDEX "OrderCollectionItem_collectionId_position_idx" ON "OrderCollectionItem"("collectionId", "position");

-- CreateIndex
CREATE INDEX "OrderCollectionItem_variantId_idx" ON "OrderCollectionItem"("variantId");

-- CreateIndex
CREATE UNIQUE INDEX "OrderCollectionItem_collectionId_variantId_key" ON "OrderCollectionItem"("collectionId", "variantId");

-- AddForeignKey
ALTER TABLE "OrderCollection" ADD CONSTRAINT "OrderCollection_restaurantId_fkey" FOREIGN KEY ("restaurantId") REFERENCES "Restaurant"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "OrderCollectionItem" ADD CONSTRAINT "OrderCollectionItem_collectionId_fkey" FOREIGN KEY ("collectionId") REFERENCES "OrderCollection"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "OrderCollectionItem" ADD CONSTRAINT "OrderCollectionItem_variantId_fkey" FOREIGN KEY ("variantId") REFERENCES "MenuItemVariant"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
