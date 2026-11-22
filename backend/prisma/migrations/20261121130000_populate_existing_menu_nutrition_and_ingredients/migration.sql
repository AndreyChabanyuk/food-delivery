-- The previous migrations created the nutrition and ingredient columns, but
-- existing catalog rows were created by an older seed. Fill only missing data.

WITH menu_profiles AS (
    SELECT
        v."id" AS variant_id,
        v."servingGrams" AS existing_grams,
        r."slug" AS restaurant_slug,
        c."slug" AS category_slug,
        mi."name" AS item_name,
        v."name" AS variant_name,
        CASE
            WHEN r."slug" = 'dodo-pizza' AND mi."name" ILIKE '%четыре сыра%' THEN 470.0
            WHEN r."slug" = 'dodo-pizza' AND mi."name" ILIKE '%маргарита%' THEN 430.0
            WHEN r."slug" = 'dodo-pizza' AND mi."name" ILIKE '%ветчина и грибы%' THEN 480.0
            WHEN r."slug" = 'dodo-pizza' AND mi."name" ILIKE '%мясная%' THEN 500.0
            WHEN r."slug" = 'dodo-pizza' AND replace(lower(mi."name"), 'ё', 'е') LIKE '%цыпленок барбекю%' THEN 490.0
            WHEN r."slug" = 'dodo-pizza' THEN 450.0
            WHEN r."slug" = 'vkusno-i-tochka' AND c."slug" = 'burgers' THEN 220.0
            WHEN r."slug" = 'vkusno-i-tochka' AND c."slug" = 'desserts' THEN 100.0
            WHEN r."slug" = 'vkusno-i-tochka' AND c."slug" = 'snacks-salads' THEN 140.0
            WHEN r."slug" = 'tanuki' AND c."slug" = 'rolls' THEN 225.0
            WHEN r."slug" = 'tanuki' AND c."slug" = 'hot-tanuki' THEN 300.0
            WHEN r."slug" = 'sushi-wok' AND c."slug" = 'rolls' THEN 220.0
            WHEN r."slug" = 'burger-king' AND c."slug" = 'burgers' THEN 250.0
            WHEN r."slug" = 'rostics' AND c."slug" = 'burgers' THEN 230.0
            WHEN r."slug" = 'hinkali-point' AND c."slug" = 'hinkali' THEN 300.0
            WHEN c."slug" IN ('drinks', 'beverages') THEN 500.0
            WHEN c."slug" IN ('fries', 'hashbrowns') THEN 150.0
            WHEN c."slug" IN ('desserts', 'maffins', 'syrniki') THEN 100.0
            WHEN c."slug" = 'toasts' THEN 150.0
            WHEN c."slug" = 'omlette' THEN 200.0
            WHEN c."slug" = 'souses' THEN 30.0
            ELSE 250.0
        END AS reference_grams,
        CASE
            WHEN r."slug" = 'dodo-pizza' AND mi."name" ILIKE '%четыре сыра%' THEN ARRAY[52.0, 46.0, 142.0, 1190.0]
            WHEN r."slug" = 'dodo-pizza' AND mi."name" ILIKE '%маргарита%' THEN ARRAY[40.0, 34.0, 132.0, 1010.0]
            WHEN r."slug" = 'dodo-pizza' AND mi."name" ILIKE '%ветчина и грибы%' THEN ARRAY[48.0, 40.0, 140.0, 1120.0]
            WHEN r."slug" = 'dodo-pizza' AND mi."name" ILIKE '%мясная%' THEN ARRAY[55.0, 50.0, 145.0, 1300.0]
            WHEN r."slug" = 'dodo-pizza' AND replace(lower(mi."name"), 'ё', 'е') LIKE '%цыпленок барбекю%' THEN ARRAY[53.0, 43.0, 140.0, 1200.0]
            WHEN r."slug" = 'dodo-pizza' THEN ARRAY[48.0, 42.0, 137.0, 1140.0]
            WHEN r."slug" = 'vkusno-i-tochka' AND c."slug" = 'burgers' THEN ARRAY[24.0, 25.0, 38.0, 470.0]
            WHEN r."slug" = 'vkusno-i-tochka' AND c."slug" = 'desserts' THEN ARRAY[5.0, 14.0, 38.0, 300.0]
            WHEN r."slug" = 'vkusno-i-tochka' AND c."slug" = 'snacks-salads' THEN ARRAY[10.0, 12.0, 26.0, 260.0]
            WHEN r."slug" = 'tanuki' AND c."slug" = 'rolls' THEN ARRAY[16.0, 12.0, 48.0, 365.0]
            WHEN r."slug" = 'tanuki' AND c."slug" = 'hot-tanuki' THEN ARRAY[18.0, 13.0, 35.0, 330.0]
            WHEN r."slug" = 'sushi-wok' AND c."slug" = 'rolls' THEN ARRAY[15.0, 11.0, 47.0, 350.0]
            WHEN r."slug" = 'burger-king' AND c."slug" = 'burgers' THEN ARRAY[23.0, 26.0, 38.0, 490.0]
            WHEN r."slug" = 'rostics' AND c."slug" = 'burgers' THEN ARRAY[20.0, 21.0, 34.0, 400.0]
            WHEN r."slug" = 'hinkali-point' AND c."slug" = 'hinkali' THEN ARRAY[18.0, 14.0, 44.0, 370.0]
            WHEN c."slug" IN ('drinks', 'beverages') THEN ARRAY[0.0, 0.0, 53.0, 210.0]
            WHEN c."slug" IN ('fries', 'hashbrowns') THEN ARRAY[4.0, 15.0, 41.0, 320.0]
            WHEN c."slug" IN ('desserts', 'maffins', 'syrniki') THEN ARRAY[5.0, 14.0, 38.0, 300.0]
            WHEN c."slug" = 'toasts' THEN ARRAY[12.0, 10.0, 35.0, 290.0]
            WHEN c."slug" = 'omlette' THEN ARRAY[14.0, 17.0, 2.0, 220.0]
            WHEN c."slug" = 'souses' THEN ARRAY[1.0, 20.0, 25.0, 300.0]
            ELSE ARRAY[10.0, 10.0, 30.0, 250.0]
        END AS reference_nutrition
    FROM "MenuItemVariant" v
    JOIN "MenuItem" mi ON mi."id" = v."menuItemId"
    JOIN "MenuCategory" mc ON mc."id" = mi."categoryId"
    JOIN "Menu" m ON m."id" = mc."menuId"
    JOIN "Restaurant" r ON r."id" = m."restaurantId"
    LEFT JOIN "Category" c ON c."id" = mc."categoryId"
    WHERE mi."isActive" = true
), sized_profiles AS (
    SELECT *,
        CASE
            WHEN restaurant_slug = 'dodo-pizza' AND variant_name ILIKE '%25 см%' THEN POWER(25.0 / 30.0, 2)
            WHEN restaurant_slug = 'dodo-pizza' AND variant_name ILIKE '%40 см%' THEN POWER(40.0 / 30.0, 2)
            ELSE 1.0
        END AS size_scale
    FROM menu_profiles
), estimates AS (
    SELECT *,
        COALESCE(existing_grams, ROUND(reference_grams * size_scale)) AS serving_grams,
        reference_nutrition[1] * size_scale AS protein,
        reference_nutrition[2] * size_scale AS fat,
        reference_nutrition[3] * size_scale AS carbs,
        reference_nutrition[4] * size_scale AS calories
    FROM sized_profiles
)
UPDATE "MenuItemVariant" v
SET
    "servingGrams" = COALESCE(v."servingGrams", estimates.serving_grams),
    "proteinPerServing" = COALESCE(v."proteinPerServing", estimates.protein),
    "fatPerServing" = COALESCE(v."fatPerServing", estimates.fat),
    "carbsPerServing" = COALESCE(v."carbsPerServing", estimates.carbs),
    "caloriesPerServing" = COALESCE(v."caloriesPerServing", estimates.calories),
    "proteinPer100g" = COALESCE(v."proteinPer100g", estimates.protein / estimates.serving_grams * 100.0),
    "fatPer100g" = COALESCE(v."fatPer100g", estimates.fat / estimates.serving_grams * 100.0),
    "carbsPer100g" = COALESCE(v."carbsPer100g", estimates.carbs / estimates.serving_grams * 100.0),
    "caloriesPer100g" = COALESCE(v."caloriesPer100g", estimates.calories / estimates.serving_grams * 100.0),
    "nutritionIsEstimate" = true
FROM estimates
WHERE v."id" = estimates.variant_id
  AND (v."proteinPerServing" IS NULL OR v."fatPerServing" IS NULL OR v."carbsPerServing" IS NULL OR v."caloriesPerServing" IS NULL);

WITH recipes AS (
    SELECT * FROM (VALUES
        ('пепперони', 'Тесто', true, false), ('пепперони', 'Томатный соус', false, true), ('пепперони', 'Моцарелла', false, true), ('пепперони', 'Пепперони', false, true), ('пепперони', 'Грибы', false, true), ('пепперони', 'Дополнительный сыр', false, true),
        ('четыре сыра', 'Тесто', true, false), ('четыре сыра', 'Томатный соус', false, true), ('четыре сыра', 'Моцарелла', false, true), ('четыре сыра', 'Чеддер', false, true), ('четыре сыра', 'Дорблю', false, true), ('четыре сыра', 'Пармезан', false, true),
        ('маргарита', 'Тесто', true, false), ('маргарита', 'Томатный соус', false, true), ('маргарита', 'Моцарелла', false, true), ('маргарита', 'Томаты', false, true),
        ('ветчина и грибы', 'Тесто', true, false), ('ветчина и грибы', 'Томатный соус', false, true), ('ветчина и грибы', 'Моцарелла', false, true), ('ветчина и грибы', 'Ветчина', false, true), ('ветчина и грибы', 'Шампиньоны', false, true),
        ('мясная', 'Тесто', true, false), ('мясная', 'Томатный соус', false, true), ('мясная', 'Моцарелла', false, true), ('мясная', 'Ветчина', false, true), ('мясная', 'Пепперони', false, true), ('мясная', 'Бекон', false, true),
        ('цыпленок барбекю', 'Тесто', true, false), ('цыпленок барбекю', 'Моцарелла', false, true), ('цыпленок барбекю', 'Курица', false, true), ('цыпленок барбекю', 'Бекон', false, true), ('цыпленок барбекю', 'Соус барбекю', false, true)
    ) AS entries(item_match, ingredient_name, is_required, can_remove)
), pizza_ingredients AS (
    SELECT mi."id" AS menu_item_id, recipes.ingredient_name, recipes.is_required, recipes.can_remove
    FROM "MenuItem" mi
    JOIN "MenuCategory" mc ON mc."id" = mi."categoryId"
    JOIN "Menu" m ON m."id" = mc."menuId"
    JOIN "Restaurant" r ON r."id" = m."restaurantId"
    JOIN "Category" c ON c."id" = mc."categoryId"
    JOIN recipes ON replace(lower(mi."name"), 'ё', 'е') LIKE '%' || replace(recipes.item_match, 'ё', 'е') || '%'
    WHERE r."slug" = 'dodo-pizza' AND c."slug" = 'pizza'
      AND NOT EXISTS (SELECT 1 FROM "MenuItemIngredient" current_ingredient WHERE current_ingredient."menuItemId" = mi."id")
), burger_ingredients AS (
    SELECT mi."id" AS menu_item_id, ingredient.ingredient_name, ingredient.is_required, ingredient.can_remove
    FROM "MenuItem" mi
    JOIN "MenuCategory" mc ON mc."id" = mi."categoryId"
    JOIN "Menu" m ON m."id" = mc."menuId"
    JOIN "Restaurant" r ON r."id" = m."restaurantId"
    JOIN "Category" c ON c."id" = mc."categoryId"
    CROSS JOIN LATERAL (
        VALUES
          (CASE WHEN lower(mi."name") LIKE '%ростмастер%' THEN 'Пшеничная лепешка' ELSE 'Булочка' END, true, false),
          (CASE WHEN lower(concat_ws(' ', mi."name", mi."description")) LIKE '%куриц%' THEN 'Куриная котлета'
                WHEN lower(concat_ws(' ', mi."name", mi."description")) LIKE '%рыб%' OR lower(concat_ws(' ', mi."name", mi."description")) LIKE '%фиш%' THEN 'Рыбная котлета'
                WHEN lower(concat_ws(' ', mi."name", mi."description")) LIKE '%раститель%' OR lower(concat_ws(' ', mi."name", mi."description")) LIKE '%вег%' THEN 'Растительная котлета'
                ELSE 'Говяжья котлета' END, true, false),
          (CASE WHEN lower(concat_ws(' ', mi."name", mi."description")) LIKE '%сыр%' OR lower(concat_ws(' ', mi."name", mi."description")) LIKE '%чиз%' THEN 'Сыр' END, false, true),
          (CASE WHEN lower(concat_ws(' ', mi."name", mi."description")) LIKE '%салат%' OR lower(concat_ws(' ', mi."name", mi."description")) LIKE '%овощ%' THEN 'Салат' END, false, true),
          (CASE WHEN lower(concat_ws(' ', mi."name", mi."description")) LIKE '%томат%' OR lower(concat_ws(' ', mi."name", mi."description")) LIKE '%помидор%' OR lower(concat_ws(' ', mi."name", mi."description")) LIKE '%овощ%' THEN 'Помидор' END, false, true),
          (CASE WHEN lower(concat_ws(' ', mi."name", mi."description")) LIKE '%огур%' OR lower(concat_ws(' ', mi."name", mi."description")) LIKE '%овощ%' THEN 'Огурцы' END, false, true),
          (CASE WHEN lower(concat_ws(' ', mi."name", mi."description")) LIKE '%лук%' THEN 'Лук' END, false, true),
          (CASE WHEN lower(concat_ws(' ', mi."name", mi."description")) LIKE '%халапень%' THEN 'Халапеньо' END, false, true),
          (CASE WHEN lower(concat_ws(' ', mi."name", mi."description")) LIKE '%соус%' THEN 'Соус' END, false, true)
    ) AS ingredient(ingredient_name, is_required, can_remove)
    WHERE r."slug" IN ('vkusno-i-tochka', 'burger-king', 'rostics')
      AND c."slug" = 'burgers'
      AND ingredient.ingredient_name IS NOT NULL
      AND NOT EXISTS (SELECT 1 FROM "MenuItemIngredient" current_ingredient WHERE current_ingredient."menuItemId" = mi."id")
), roll_ingredients AS (
    SELECT mi."id" AS menu_item_id, ingredient.ingredient_name, ingredient.is_required, ingredient.can_remove
    FROM "MenuItem" mi
    JOIN "MenuCategory" mc ON mc."id" = mi."categoryId"
    JOIN "Menu" m ON m."id" = mc."menuId"
    JOIN "Restaurant" r ON r."id" = m."restaurantId"
    JOIN "Category" c ON c."id" = mc."categoryId"
    CROSS JOIN LATERAL (
        VALUES
          ('Рис', true, false), ('Нори', true, false),
          (CASE WHEN lower(concat_ws(' ', mi."name", mi."description")) LIKE '%лосос%' THEN 'Лосось'
                WHEN lower(concat_ws(' ', mi."name", mi."description")) LIKE '%кревет%' THEN 'Креветка'
                WHEN lower(concat_ws(' ', mi."name", mi."description")) LIKE '%угор%' THEN 'Угорь'
                WHEN lower(concat_ws(' ', mi."name", mi."description")) LIKE '%краб%' OR lower(concat_ws(' ', mi."name", mi."description")) LIKE '%калифорни%' THEN 'Крабовая начинка'
                ELSE 'Начинка ролла' END, true, false),
          (CASE WHEN lower(concat_ws(' ', mi."name", mi."description")) LIKE '%огур%' THEN 'Огурец' END, false, true),
          (CASE WHEN lower(concat_ws(' ', mi."name", mi."description")) LIKE '%авокадо%' THEN 'Авокадо' END, false, true),
          (CASE WHEN lower(concat_ws(' ', mi."name", mi."description")) LIKE '%кунжут%' THEN 'Кунжут' END, false, true),
          (CASE WHEN lower(concat_ws(' ', mi."name", mi."description")) LIKE '%соус%' THEN 'Соус' END, false, true)
    ) AS ingredient(ingredient_name, is_required, can_remove)
    WHERE r."slug" IN ('tanuki', 'sushi-wok') AND c."slug" = 'rolls'
      AND ingredient.ingredient_name IS NOT NULL
      AND NOT EXISTS (SELECT 1 FROM "MenuItemIngredient" current_ingredient WHERE current_ingredient."menuItemId" = mi."id")
), ingredients_to_insert AS (
    SELECT * FROM pizza_ingredients
    UNION ALL SELECT * FROM burger_ingredients
    UNION ALL SELECT * FROM roll_ingredients
), positioned AS (
    SELECT menu_item_id, ingredient_name, is_required, can_remove,
        row_number() OVER (PARTITION BY menu_item_id ORDER BY is_required DESC, ingredient_name) - 1 AS position
    FROM ingredients_to_insert
), ingredient_profiles AS (
    SELECT *,
        CASE
            WHEN lower(ingredient_name) LIKE '%тест%' THEN 220.0
            WHEN lower(ingredient_name) LIKE '%булоч%' THEN 55.0
            WHEN lower(ingredient_name) LIKE '%лепеш%' THEN 55.0
            WHEN lower(ingredient_name) LIKE '%моцарел%' THEN 85.0
            WHEN lower(ingredient_name) LIKE '%рис%' THEN 120.0
            WHEN lower(ingredient_name) LIKE '%нори%' THEN 3.0
            WHEN lower(ingredient_name) LIKE '%котлет%' OR lower(ingredient_name) LIKE '%куриц%' OR lower(ingredient_name) LIKE '%говяж%' OR lower(ingredient_name) LIKE '%рыб%' OR lower(ingredient_name) LIKE '%лосос%' OR lower(ingredient_name) LIKE '%кревет%' OR lower(ingredient_name) LIKE '%угор%' OR lower(ingredient_name) LIKE '%краб%' THEN 50.0
            WHEN lower(ingredient_name) LIKE '%пепперони%' OR lower(ingredient_name) LIKE '%ветчин%' OR lower(ingredient_name) LIKE '%бекон%' THEN 35.0
            WHEN lower(ingredient_name) LIKE '%сыр%' OR lower(ingredient_name) LIKE '%чеддер%' OR lower(ingredient_name) LIKE '%пармезан%' OR lower(ingredient_name) LIKE '%дорблю%' THEN 25.0
            WHEN lower(ingredient_name) LIKE '%соус%' THEN 35.0
            ELSE 15.0
        END AS grams
    FROM positioned
), inserted_ingredients AS (
    INSERT INTO "MenuItemIngredient" (
        "id", "name", "position", "isRequired", "canRemove", "menuItemId",
        "gramsPerReferenceServing", "proteinPerReferenceServing", "fatPerReferenceServing",
        "carbsPerReferenceServing", "caloriesPerReferenceServing", "nutritionIsEstimate"
    )
    SELECT
        md5(random()::text || clock_timestamp()::text || menu_item_id || ingredient_name),
        ingredient_name, position, is_required, can_remove, menu_item_id, grams,
        round((grams * CASE WHEN lower(ingredient_name) LIKE '%сыр%' OR lower(ingredient_name) LIKE '%моцарел%' OR lower(ingredient_name) LIKE '%чеддер%' OR lower(ingredient_name) LIKE '%пармезан%' OR lower(ingredient_name) LIKE '%дорблю%' THEN 23 WHEN lower(ingredient_name) LIKE '%соус%' THEN 1 WHEN lower(ingredient_name) LIKE '%тест%' OR lower(ingredient_name) LIKE '%булоч%' OR lower(ingredient_name) LIKE '%лепеш%' THEN 9 WHEN lower(ingredient_name) LIKE '%рис%' THEN 3 WHEN lower(ingredient_name) LIKE '%нори%' THEN 3 WHEN lower(ingredient_name) LIKE '%котлет%' OR lower(ingredient_name) LIKE '%куриц%' OR lower(ingredient_name) LIKE '%говяж%' OR lower(ingredient_name) LIKE '%рыб%' OR lower(ingredient_name) LIKE '%лосос%' OR lower(ingredient_name) LIKE '%кревет%' OR lower(ingredient_name) LIKE '%угор%' OR lower(ingredient_name) LIKE '%краб%' OR lower(ingredient_name) LIKE '%пепперони%' OR lower(ingredient_name) LIKE '%ветчин%' OR lower(ingredient_name) LIKE '%бекон%' THEN 21 ELSE 1 END / 100.0)::numeric, 2)::double precision,
        round((grams * CASE WHEN lower(ingredient_name) LIKE '%сыр%' OR lower(ingredient_name) LIKE '%моцарел%' OR lower(ingredient_name) LIKE '%чеддер%' OR lower(ingredient_name) LIKE '%пармезан%' OR lower(ingredient_name) LIKE '%дорблю%' THEN 29 WHEN lower(ingredient_name) LIKE '%соус%' THEN 20 WHEN lower(ingredient_name) LIKE '%тест%' OR lower(ingredient_name) LIKE '%булоч%' OR lower(ingredient_name) LIKE '%лепеш%' THEN 4 WHEN lower(ingredient_name) LIKE '%котлет%' OR lower(ingredient_name) LIKE '%куриц%' OR lower(ingredient_name) LIKE '%говяж%' OR lower(ingredient_name) LIKE '%рыб%' OR lower(ingredient_name) LIKE '%лосос%' OR lower(ingredient_name) LIKE '%кревет%' OR lower(ingredient_name) LIKE '%угор%' OR lower(ingredient_name) LIKE '%краб%' OR lower(ingredient_name) LIKE '%пепперони%' OR lower(ingredient_name) LIKE '%ветчин%' OR lower(ingredient_name) LIKE '%бекон%' THEN 13 ELSE 0.3 END / 100.0)::numeric, 2)::double precision,
        round((grams * CASE WHEN lower(ingredient_name) LIKE '%сыр%' OR lower(ingredient_name) LIKE '%моцарел%' OR lower(ingredient_name) LIKE '%чеддер%' OR lower(ingredient_name) LIKE '%пармезан%' OR lower(ingredient_name) LIKE '%дорблю%' THEN 2 WHEN lower(ingredient_name) LIKE '%соус%' THEN 25 WHEN lower(ingredient_name) LIKE '%тест%' OR lower(ingredient_name) LIKE '%булоч%' OR lower(ingredient_name) LIKE '%лепеш%' THEN 50 WHEN lower(ingredient_name) LIKE '%рис%' THEN 28 WHEN lower(ingredient_name) LIKE '%котлет%' OR lower(ingredient_name) LIKE '%куриц%' OR lower(ingredient_name) LIKE '%говяж%' OR lower(ingredient_name) LIKE '%рыб%' OR lower(ingredient_name) LIKE '%лосос%' OR lower(ingredient_name) LIKE '%кревет%' OR lower(ingredient_name) LIKE '%угор%' OR lower(ingredient_name) LIKE '%краб%' OR lower(ingredient_name) LIKE '%пепперони%' OR lower(ingredient_name) LIKE '%ветчин%' OR lower(ingredient_name) LIKE '%бекон%' THEN 3 ELSE 5 END / 100.0)::numeric, 2)::double precision,
        round((grams * CASE WHEN lower(ingredient_name) LIKE '%сыр%' OR lower(ingredient_name) LIKE '%моцарел%' OR lower(ingredient_name) LIKE '%чеддер%' OR lower(ingredient_name) LIKE '%пармезан%' OR lower(ingredient_name) LIKE '%дорблю%' THEN 360 WHEN lower(ingredient_name) LIKE '%соус%' THEN 300 WHEN lower(ingredient_name) LIKE '%тест%' OR lower(ingredient_name) LIKE '%булоч%' OR lower(ingredient_name) LIKE '%лепеш%' THEN 280 WHEN lower(ingredient_name) LIKE '%котлет%' OR lower(ingredient_name) LIKE '%куриц%' OR lower(ingredient_name) LIKE '%говяж%' OR lower(ingredient_name) LIKE '%рыб%' OR lower(ingredient_name) LIKE '%лосос%' OR lower(ingredient_name) LIKE '%кревет%' OR lower(ingredient_name) LIKE '%угор%' OR lower(ingredient_name) LIKE '%краб%' OR lower(ingredient_name) LIKE '%пепперони%' OR lower(ingredient_name) LIKE '%ветчин%' OR lower(ingredient_name) LIKE '%бекон%' THEN 220 ELSE 30 END / 100.0)::numeric, 2)::double precision,
        true
    FROM ingredient_profiles
    ON CONFLICT ("menuItemId", "position") DO NOTHING
    RETURNING "menuItemId"
)
UPDATE "MenuItem"
SET "catalogVersion" = "catalogVersion" + 1
WHERE "id" IN (SELECT DISTINCT "menuItemId" FROM inserted_ingredients);
