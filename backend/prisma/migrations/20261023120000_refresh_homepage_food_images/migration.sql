UPDATE "Restaurant"
SET "name" = 'Вкусно — и точка'
WHERE "slug" = 'vkusno-i-tochka';

UPDATE "MenuItem" AS item
SET "image" = '/images/home/cherry-cola.webp'
FROM "MenuCategory" AS category
JOIN "Menu" AS menu ON menu."id" = category."menuId"
JOIN "Restaurant" AS restaurant ON restaurant."id" = menu."restaurantId"
WHERE item."categoryId" = category."id"
  AND restaurant."slug" = 'vkusno-i-tochka'
  AND item."name" = 'Кола со вкусом вишни';

UPDATE "MenuItem" AS item
SET "image" = '/images/home/french-fries.webp'
FROM "MenuCategory" AS category
JOIN "Menu" AS menu ON menu."id" = category."menuId"
JOIN "Restaurant" AS restaurant ON restaurant."id" = menu."restaurantId"
WHERE item."categoryId" = category."id"
  AND restaurant."slug" = 'vkusno-i-tochka'
  AND item."name" = 'Картофель Фри';

UPDATE "MenuItem" AS item
SET "image" = '/images/home/caesar-salad.webp'
FROM "MenuCategory" AS category
JOIN "Menu" AS menu ON menu."id" = category."menuId"
JOIN "Restaurant" AS restaurant ON restaurant."id" = menu."restaurantId"
WHERE item."categoryId" = category."id"
  AND restaurant."slug" = 'vkusno-i-tochka'
  AND item."name" = 'Салат Цезарь';

UPDATE "MenuItem" AS item
SET "image" = '/images/home/strawberry-cream-pie.webp'
FROM "MenuCategory" AS category
JOIN "Menu" AS menu ON menu."id" = category."menuId"
JOIN "Restaurant" AS restaurant ON restaurant."id" = menu."restaurantId"
WHERE item."categoryId" = category."id"
  AND restaurant."slug" = 'vkusno-i-tochka'
  AND item."name" = 'Пирожок Клубника со сливками';

UPDATE "MenuItem" AS item
SET "image" = '/images/home/big-hit-burger.webp'
FROM "MenuCategory" AS category
JOIN "Menu" AS menu ON menu."id" = category."menuId"
JOIN "Restaurant" AS restaurant ON restaurant."id" = menu."restaurantId"
WHERE item."categoryId" = category."id"
  AND restaurant."slug" = 'vkusno-i-tochka'
  AND item."name" = 'Биг хит';

UPDATE "MenuItem" AS item
SET "image" = '/images/home/philadelphia-rolls.webp'
FROM "MenuCategory" AS category
JOIN "Menu" AS menu ON menu."id" = category."menuId"
JOIN "Restaurant" AS restaurant ON restaurant."id" = menu."restaurantId"
WHERE item."categoryId" = category."id"
  AND restaurant."slug" IN ('tanuki', 'sushi-wok')
  AND item."name" = 'Филадельфия';

UPDATE "OrderCollection"
SET "coverImage" = '/images/home/caesar-salad.webp'
WHERE "slug" = 'after-workout';
