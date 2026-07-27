/*
  Warnings:

  - You are about to drop the column `name` on the `MenuCategory` table. All the data in the column will be lost.
  - A unique constraint covering the columns `[menuId,categoryId]` on the table `MenuCategory` will be added. If there are existing duplicate values, this will fail.
  - Added the required column `categoryId` to the `MenuCategory` table without a default value. This is not possible if the table is not empty.

*/
-- DropIndex
DROP INDEX "MenuCategory_menuId_name_key";

-- AlterTable
ALTER TABLE "MenuCategory" DROP COLUMN "name",
ADD COLUMN     "categoryId" TEXT NOT NULL;

-- CreateTable
CREATE TABLE "Category" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "slug" TEXT NOT NULL,

    CONSTRAINT "Category_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "Category_name_key" ON "Category"("name");

-- CreateIndex
CREATE UNIQUE INDEX "Category_slug_key" ON "Category"("slug");

-- CreateIndex
CREATE INDEX "ItemAvailability_itemId_idx" ON "ItemAvailability"("itemId");

-- CreateIndex
CREATE INDEX "MenuCategory_categoryId_idx" ON "MenuCategory"("categoryId");

-- CreateIndex
CREATE UNIQUE INDEX "MenuCategory_menuId_categoryId_key" ON "MenuCategory"("menuId", "categoryId");

-- CreateIndex
CREATE INDEX "Modifier_groupId_idx" ON "Modifier"("groupId");

-- CreateIndex
CREATE INDEX "ModifierGroup_variantId_idx" ON "ModifierGroup"("variantId");

-- CreateIndex
CREATE INDEX "OrderItemModifier_orderItemId_idx" ON "OrderItemModifier"("orderItemId");

-- CreateIndex
CREATE INDEX "OrderItemModifier_modifierId_idx" ON "OrderItemModifier"("modifierId");

-- AddForeignKey
ALTER TABLE "MenuCategory" ADD CONSTRAINT "MenuCategory_categoryId_fkey" FOREIGN KEY ("categoryId") REFERENCES "Category"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
