ALTER TABLE "MenuItem"
ADD COLUMN "catalogVersion" INTEGER NOT NULL DEFAULT 1;

CREATE TABLE "MenuItemIngredient" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "position" INTEGER NOT NULL DEFAULT 0,
    "isRequired" BOOLEAN NOT NULL DEFAULT false,
    "canRemove" BOOLEAN NOT NULL DEFAULT true,
    "menuItemId" TEXT NOT NULL,
    CONSTRAINT "MenuItemIngredient_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "MenuItemIngredient_menuItemId_position_key"
ON "MenuItemIngredient"("menuItemId", "position");

CREATE INDEX "MenuItemIngredient_menuItemId_idx"
ON "MenuItemIngredient"("menuItemId");

ALTER TABLE "MenuItemIngredient"
ADD CONSTRAINT "MenuItemIngredient_menuItemId_fkey"
FOREIGN KEY ("menuItemId") REFERENCES "MenuItem"("id") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "MenuItemVariant"
ADD COLUMN "nutritionIsEstimate" BOOLEAN NOT NULL DEFAULT false;

ALTER TABLE "CartItem"
ADD COLUMN "removedIngredients" TEXT[] NOT NULL DEFAULT ARRAY[]::TEXT[],
ADD COLUMN "catalogVersion" INTEGER NOT NULL DEFAULT 1;

ALTER TABLE "OrderItem"
ADD COLUMN "catalogVersion" INTEGER NOT NULL DEFAULT 1;

CREATE TABLE "OrderItemRemovedIngredient" (
    "id" TEXT NOT NULL,
    "orderItemId" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "position" INTEGER NOT NULL DEFAULT 0,
    CONSTRAINT "OrderItemRemovedIngredient_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "OrderItemRemovedIngredient_orderItemId_position_key"
ON "OrderItemRemovedIngredient"("orderItemId", "position");

CREATE INDEX "OrderItemRemovedIngredient_orderItemId_idx"
ON "OrderItemRemovedIngredient"("orderItemId");

ALTER TABLE "OrderItemRemovedIngredient"
ADD CONSTRAINT "OrderItemRemovedIngredient_orderItemId_fkey"
FOREIGN KEY ("orderItemId") REFERENCES "OrderItem"("id") ON DELETE CASCADE ON UPDATE CASCADE;
