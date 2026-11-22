-- Add the five Dodo pizzas that were added to seed after this database had
-- already been populated. This is additive and skips any existing dish.
WITH pizza_seed(name, description, price, grams, protein, fat, carbs, calories) AS (
    VALUES
        ('Четыре сыра', 'Моцарелла, чеддер, дорблю и пармезан.', 620, 470.0, 52.0, 46.0, 142.0, 1190.0),
        ('Маргарита', 'Моцарелла, томаты и томатный соус.', 490, 430.0, 40.0, 34.0, 132.0, 1010.0),
        ('Ветчина и грибы', 'Ветчина, шампиньоны, моцарелла и томатный соус.', 590, 480.0, 48.0, 40.0, 140.0, 1120.0),
        ('Мясная', 'Ветчина, пепперони, бекон и моцарелла.', 690, 500.0, 55.0, 50.0, 145.0, 1300.0),
        ('Цыплёнок барбекю', 'Курица, бекон, моцарелла и соус барбекю.', 650, 490.0, 53.0, 43.0, 140.0, 1200.0)
)
INSERT INTO "MenuItem" ("id", "name", "description", "image", "categoryId")
SELECT
    md5('seed:dodo-pizza:' || pizza_seed.name),
    pizza_seed.name,
    pizza_seed.description,
    '/images/categories/Pizza.png',
    mc."id"
FROM pizza_seed
JOIN "Restaurant" r ON r."slug" = 'dodo-pizza'
JOIN "Menu" m ON m."restaurantId" = r."id"
JOIN "MenuCategory" mc ON mc."menuId" = m."id"
JOIN "Category" c ON c."id" = mc."categoryId" AND c."slug" = 'pizza'
WHERE NOT EXISTS (
    SELECT 1 FROM "MenuItem" existing
    WHERE existing."categoryId" = mc."id"
      AND replace(lower(existing."name"), 'ё', 'е') = replace(lower(pizza_seed.name), 'ё', 'е')
);

WITH pizza_seed(name, price, grams, protein, fat, carbs, calories) AS (
    VALUES
        ('Четыре сыра', 620, 470.0, 52.0, 46.0, 142.0, 1190.0),
        ('Маргарита', 490, 430.0, 40.0, 34.0, 132.0, 1010.0),
        ('Ветчина и грибы', 590, 480.0, 48.0, 40.0, 140.0, 1120.0),
        ('Мясная', 690, 500.0, 55.0, 50.0, 145.0, 1300.0),
        ('Цыплёнок барбекю', 650, 490.0, 53.0, 43.0, 140.0, 1200.0)
), variants(name, diameter, size_scale, price_scale) AS (
    VALUES ('25 см', 25.0, POWER(25.0 / 30.0, 2), 0.72),
           ('30 см', 30.0, 1.0, 1.0),
           ('40 см', 40.0, POWER(40.0 / 30.0, 2), 1.55)
)
INSERT INTO "MenuItemVariant" (
    "id", "name", "price", "proteinPer100g", "fatPer100g", "carbsPer100g", "caloriesPer100g",
    "proteinPerServing", "fatPerServing", "carbsPerServing", "caloriesPerServing", "servingGrams", "nutritionIsEstimate", "menuItemId"
)
SELECT
    md5('seed:dodo-pizza:' || pizza_seed.name || ':' || variants.name),
    variants.name,
    round(pizza_seed.price * variants.price_scale)::integer,
    pizza_seed.protein / pizza_seed.grams * 100.0,
    pizza_seed.fat / pizza_seed.grams * 100.0,
    pizza_seed.carbs / pizza_seed.grams * 100.0,
    pizza_seed.calories / pizza_seed.grams * 100.0,
    pizza_seed.protein * variants.size_scale,
    pizza_seed.fat * variants.size_scale,
    pizza_seed.carbs * variants.size_scale,
    pizza_seed.calories * variants.size_scale,
    round(pizza_seed.grams * variants.size_scale),
    true,
    mi."id"
FROM pizza_seed
JOIN "MenuItem" mi ON replace(lower(mi."name"), 'ё', 'е') = replace(lower(pizza_seed.name), 'ё', 'е')
JOIN "MenuCategory" mc ON mc."id" = mi."categoryId"
JOIN "Menu" m ON m."id" = mc."menuId"
JOIN "Restaurant" r ON r."id" = m."restaurantId" AND r."slug" = 'dodo-pizza'
CROSS JOIN variants
WHERE NOT EXISTS (
    SELECT 1 FROM "MenuItemVariant" existing WHERE existing."menuItemId" = mi."id"
);

WITH recipes(item_name, ingredient_name, position, is_required, can_remove) AS (
    VALUES
        ('Четыре сыра', 'Тесто', 0, true, false),
        ('Четыре сыра', 'Моцарелла', 1, false, true),
        ('Четыре сыра', 'Чеддер', 2, false, true),
        ('Четыре сыра', 'Дорблю', 3, false, true),
        ('Четыре сыра', 'Пармезан', 4, false, true),
        ('Маргарита', 'Тесто', 0, true, false),
        ('Маргарита', 'Томатный соус', 1, false, true),
        ('Маргарита', 'Моцарелла', 2, false, true),
        ('Маргарита', 'Томаты', 3, false, true),
        ('Ветчина и грибы', 'Тесто', 0, true, false),
        ('Ветчина и грибы', 'Томатный соус', 1, false, true),
        ('Ветчина и грибы', 'Моцарелла', 2, false, true),
        ('Ветчина и грибы', 'Ветчина', 3, false, true),
        ('Ветчина и грибы', 'Шампиньоны', 4, false, true),
        ('Мясная', 'Тесто', 0, true, false),
        ('Мясная', 'Томатный соус', 1, false, true),
        ('Мясная', 'Моцарелла', 2, false, true),
        ('Мясная', 'Ветчина', 3, false, true),
        ('Мясная', 'Пепперони', 4, false, true),
        ('Мясная', 'Бекон', 5, false, true),
        ('Цыплёнок барбекю', 'Тесто', 0, true, false),
        ('Цыплёнок барбекю', 'Моцарелла', 1, false, true),
        ('Цыплёнок барбекю', 'Курица', 2, false, true),
        ('Цыплёнок барбекю', 'Бекон', 3, false, true),
        ('Цыплёнок барбекю', 'Соус барбекю', 4, false, true)
), ingredient_profiles AS (
    SELECT recipes.*,
        CASE
            WHEN lower(ingredient_name) LIKE '%тест%' THEN 220.0
            WHEN lower(ingredient_name) LIKE '%моцарел%' THEN 85.0
            WHEN lower(ingredient_name) LIKE '%сыр%' OR lower(ingredient_name) LIKE '%чеддер%' OR lower(ingredient_name) LIKE '%пармезан%' OR lower(ingredient_name) LIKE '%дорблю%' THEN 25.0
            WHEN lower(ingredient_name) LIKE '%соус%' THEN 35.0
            WHEN lower(ingredient_name) LIKE '%пепперони%' OR lower(ingredient_name) LIKE '%ветчин%' OR lower(ingredient_name) LIKE '%бекон%' THEN 35.0
            ELSE 15.0
        END AS grams
    FROM recipes
), inserted_ingredients AS (
    INSERT INTO "MenuItemIngredient" (
        "id", "name", "position", "isRequired", "canRemove", "menuItemId",
        "gramsPerReferenceServing", "proteinPerReferenceServing", "fatPerReferenceServing",
        "carbsPerReferenceServing", "caloriesPerReferenceServing", "nutritionIsEstimate"
    )
    SELECT
        md5('seed:dodo-pizza:ingredient:' || mi."id" || ':' || ingredient_profiles.position::text),
        ingredient_profiles.ingredient_name,
        ingredient_profiles.position,
        ingredient_profiles.is_required,
        ingredient_profiles.can_remove,
        mi."id",
        grams,
        round((grams * CASE WHEN lower(ingredient_name) LIKE '%сыр%' OR lower(ingredient_name) LIKE '%моцарел%' OR lower(ingredient_name) LIKE '%чеддер%' OR lower(ingredient_name) LIKE '%пармезан%' OR lower(ingredient_name) LIKE '%дорблю%' THEN 23 WHEN lower(ingredient_name) LIKE '%соус%' THEN 1 WHEN lower(ingredient_name) LIKE '%тест%' THEN 9 WHEN lower(ingredient_name) LIKE '%куриц%' OR lower(ingredient_name) LIKE '%пепперони%' OR lower(ingredient_name) LIKE '%ветчин%' OR lower(ingredient_name) LIKE '%бекон%' THEN 21 ELSE 1 END / 100.0)::numeric, 2)::double precision,
        round((grams * CASE WHEN lower(ingredient_name) LIKE '%сыр%' OR lower(ingredient_name) LIKE '%моцарел%' OR lower(ingredient_name) LIKE '%чеддер%' OR lower(ingredient_name) LIKE '%пармезан%' OR lower(ingredient_name) LIKE '%дорблю%' THEN 29 WHEN lower(ingredient_name) LIKE '%соус%' THEN 20 WHEN lower(ingredient_name) LIKE '%тест%' THEN 4 WHEN lower(ingredient_name) LIKE '%куриц%' OR lower(ingredient_name) LIKE '%пепперони%' OR lower(ingredient_name) LIKE '%ветчин%' OR lower(ingredient_name) LIKE '%бекон%' THEN 13 ELSE 0.3 END / 100.0)::numeric, 2)::double precision,
        round((grams * CASE WHEN lower(ingredient_name) LIKE '%сыр%' OR lower(ingredient_name) LIKE '%моцарел%' OR lower(ingredient_name) LIKE '%чеддер%' OR lower(ingredient_name) LIKE '%пармезан%' OR lower(ingredient_name) LIKE '%дорблю%' THEN 2 WHEN lower(ingredient_name) LIKE '%соус%' THEN 25 WHEN lower(ingredient_name) LIKE '%тест%' THEN 50 WHEN lower(ingredient_name) LIKE '%куриц%' OR lower(ingredient_name) LIKE '%пепперони%' OR lower(ingredient_name) LIKE '%ветчин%' OR lower(ingredient_name) LIKE '%бекон%' THEN 3 ELSE 5 END / 100.0)::numeric, 2)::double precision,
        round((grams * CASE WHEN lower(ingredient_name) LIKE '%сыр%' OR lower(ingredient_name) LIKE '%моцарел%' OR lower(ingredient_name) LIKE '%чеддер%' OR lower(ingredient_name) LIKE '%пармезан%' OR lower(ingredient_name) LIKE '%дорблю%' THEN 360 WHEN lower(ingredient_name) LIKE '%соус%' THEN 300 WHEN lower(ingredient_name) LIKE '%тест%' THEN 280 WHEN lower(ingredient_name) LIKE '%куриц%' OR lower(ingredient_name) LIKE '%пепперони%' OR lower(ingredient_name) LIKE '%ветчин%' OR lower(ingredient_name) LIKE '%бекон%' THEN 220 ELSE 30 END / 100.0)::numeric, 2)::double precision,
        true
    FROM ingredient_profiles
    JOIN "MenuItem" mi ON replace(lower(mi."name"), 'ё', 'е') = replace(lower(ingredient_profiles.item_name), 'ё', 'е')
    JOIN "MenuCategory" mc ON mc."id" = mi."categoryId"
    JOIN "Menu" m ON m."id" = mc."menuId"
    JOIN "Restaurant" r ON r."id" = m."restaurantId" AND r."slug" = 'dodo-pizza'
    WHERE NOT EXISTS (SELECT 1 FROM "MenuItemIngredient" existing WHERE existing."menuItemId" = mi."id")
    ON CONFLICT ("menuItemId", "position") DO NOTHING
    RETURNING "menuItemId"
)
UPDATE "MenuItem"
SET "catalogVersion" = "catalogVersion" + 1
WHERE "id" IN (SELECT DISTINCT "menuItemId" FROM inserted_ingredients);
