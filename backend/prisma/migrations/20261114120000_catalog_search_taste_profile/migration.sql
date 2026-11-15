CREATE TYPE "TasteProfile" AS ENUM ('SWEET', 'SAVORY', 'NEUTRAL');

ALTER TABLE "MenuItem"
ADD COLUMN "tasteProfile" "TasteProfile" NOT NULL DEFAULT 'NEUTRAL';

UPDATE "MenuItem" AS item
SET "tasteProfile" = 'SWEET'
FROM "MenuCategory" AS menuCategory
LEFT JOIN "Category" AS category ON category.id = menuCategory."categoryId"
WHERE item."categoryId" = menuCategory.id
  AND (
    category.slug IN ('desserts', 'syrniki', 'maffins')
    OR menuCategory.name ILIKE ANY (ARRAY['%десерт%', '%сладк%', '%сырник%', '%маффин%'])
    OR item.name ILIKE ANY (ARRAY['%пирож%', '%пирог%', '%творог%', '%сырник%', '%десерт%', '%маффин%', '%чизкейк%', '%печенье%', '%морожен%', '%шоколад%', '%клубник%'])
  );

UPDATE "MenuItem" AS item
SET "tasteProfile" = 'SAVORY'
FROM "MenuCategory" AS menuCategory
LEFT JOIN "Category" AS category ON category.id = menuCategory."categoryId"
WHERE item."categoryId" = menuCategory.id
  AND item."tasteProfile" = 'NEUTRAL'
  AND (
    category.slug IN ('burgers', 'pizza', 'rolls', 'snacks-salads', 'hinkali', 'hashbrowns', 'omlette', 'toasts')
    OR menuCategory.name ILIKE ANY (ARRAY['%бургер%', '%пицц%', '%ролл%', '%суши%', '%хинкал%', '%закуск%', '%салат%', '%картоф%', '%горяч%', '%мяс%', '%суп%', '%сэндвич%', '%шаурм%', '%тост%', '%омлет%'])
  );
