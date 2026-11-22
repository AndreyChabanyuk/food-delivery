ALTER TABLE "MenuItemIngredient"
ADD COLUMN "gramsPerReferenceServing" DOUBLE PRECISION NOT NULL DEFAULT 0,
ADD COLUMN "proteinPerReferenceServing" DOUBLE PRECISION NOT NULL DEFAULT 0,
ADD COLUMN "fatPerReferenceServing" DOUBLE PRECISION NOT NULL DEFAULT 0,
ADD COLUMN "carbsPerReferenceServing" DOUBLE PRECISION NOT NULL DEFAULT 0,
ADD COLUMN "caloriesPerReferenceServing" DOUBLE PRECISION NOT NULL DEFAULT 0,
ADD COLUMN "nutritionIsEstimate" BOOLEAN NOT NULL DEFAULT true;

-- Give ingredient rows created by the previous menu migration usable approximate values.
-- Managers can replace these estimates in the restaurant menu workspace.
WITH ingredient_profiles AS (
    SELECT
        "id",
        CASE
            WHEN lower("name") LIKE '%тест%' THEN 220.0
            WHEN lower("name") LIKE '%булоч%' OR lower("name") LIKE '%лепёш%' OR lower("name") LIKE '%лепеш%' THEN 55.0
            WHEN lower("name") LIKE '%рис%' THEN 120.0
            WHEN lower("name") LIKE '%нори%' THEN 3.0
            WHEN lower("name") LIKE '%две говяж%' THEN 180.0
            WHEN lower("name") LIKE '%котлет%' OR lower("name") LIKE '%куриц%' OR lower("name") LIKE '%говяж%'
              OR lower("name") LIKE '%лосос%' OR lower("name") LIKE '%угор%' OR lower("name") LIKE '%кревет%'
              OR lower("name") LIKE '%краб%' OR lower("name") LIKE '%пепперони%' OR lower("name") LIKE '%ветчин%'
              OR lower("name") LIKE '%бекон%' THEN
                CASE WHEN lower("name") LIKE '%пепперони%' OR lower("name") LIKE '%ветчин%' OR lower("name") LIKE '%бекон%' THEN 35.0 ELSE 50.0 END
            WHEN lower("name") LIKE '%моцарел%' THEN 85.0
            WHEN lower("name") LIKE '%чеддер%' OR lower("name") LIKE '%пармезан%' OR lower("name") LIKE '%дорблю%' OR lower("name") LIKE '%сыр%' THEN 25.0
            WHEN lower("name") LIKE '%томатн%соус%' OR lower("name") LIKE '%соус%' THEN 35.0
            WHEN lower("name") LIKE '%огур%' OR lower("name") LIKE '%помидор%' OR lower("name") LIKE '%салат%'
              OR lower("name") LIKE '%лук%' OR lower("name") LIKE '%перец%' OR lower("name") LIKE '%авокадо%'
              OR lower("name") LIKE '%кунжут%' OR lower("name") LIKE '%гриб%' OR lower("name") LIKE '%шампиньон%' THEN 15.0
            ELSE 25.0
        END AS grams,
        CASE
            WHEN lower("name") LIKE '%сыр%' OR lower("name") LIKE '%моцарел%' OR lower("name") LIKE '%чеддер%'
              OR lower("name") LIKE '%пармезан%' OR lower("name") LIKE '%дорблю%' THEN 23.0
            WHEN lower("name") LIKE '%соус%' THEN 1.0
            WHEN lower("name") LIKE '%тест%' OR lower("name") LIKE '%булоч%' OR lower("name") LIKE '%лепёш%' OR lower("name") LIKE '%лепеш%' THEN 9.0
            WHEN lower("name") LIKE '%рис%' THEN 3.0
            WHEN lower("name") LIKE '%кревет%' OR lower("name") LIKE '%лосос%' OR lower("name") LIKE '%угор%' OR lower("name") LIKE '%краб%' THEN 18.0
            WHEN lower("name") LIKE '%куриц%' OR lower("name") LIKE '%котлет%' OR lower("name") LIKE '%говяж%'
              OR lower("name") LIKE '%пепперони%' OR lower("name") LIKE '%ветчин%' OR lower("name") LIKE '%бекон%' THEN 21.0
            ELSE 1.0
        END AS protein_100,
        CASE
            WHEN lower("name") LIKE '%сыр%' OR lower("name") LIKE '%моцарел%' OR lower("name") LIKE '%чеддер%'
              OR lower("name") LIKE '%пармезан%' OR lower("name") LIKE '%дорблю%' THEN 29.0
            WHEN lower("name") LIKE '%соус%' THEN 20.0
            WHEN lower("name") LIKE '%тест%' OR lower("name") LIKE '%булоч%' OR lower("name") LIKE '%лепёш%' OR lower("name") LIKE '%лепеш%' THEN 4.0
            WHEN lower("name") LIKE '%куриц%' OR lower("name") LIKE '%котлет%' OR lower("name") LIKE '%говяж%'
              OR lower("name") LIKE '%пепперони%' OR lower("name") LIKE '%ветчин%' OR lower("name") LIKE '%бекон%' THEN 13.0
            WHEN lower("name") LIKE '%кревет%' OR lower("name") LIKE '%лосос%' OR lower("name") LIKE '%угор%' OR lower("name") LIKE '%краб%' THEN 5.0
            ELSE 0.3
        END AS fat_100,
        CASE
            WHEN lower("name") LIKE '%сыр%' OR lower("name") LIKE '%моцарел%' OR lower("name") LIKE '%чеддер%'
              OR lower("name") LIKE '%пармезан%' OR lower("name") LIKE '%дорблю%' THEN 2.0
            WHEN lower("name") LIKE '%соус%' THEN 25.0
            WHEN lower("name") LIKE '%тест%' OR lower("name") LIKE '%булоч%' OR lower("name") LIKE '%лепёш%' OR lower("name") LIKE '%лепеш%' THEN 50.0
            WHEN lower("name") LIKE '%рис%' THEN 28.0
            WHEN lower("name") LIKE '%куриц%' OR lower("name") LIKE '%котлет%' OR lower("name") LIKE '%говяж%'
              OR lower("name") LIKE '%пепперони%' OR lower("name") LIKE '%ветчин%' OR lower("name") LIKE '%бекон%' THEN 3.0
            WHEN lower("name") LIKE '%кревет%' OR lower("name") LIKE '%лосос%' OR lower("name") LIKE '%угор%' OR lower("name") LIKE '%краб%' THEN 2.0
            ELSE 5.0
        END AS carbs_100,
        CASE
            WHEN lower("name") LIKE '%сыр%' OR lower("name") LIKE '%моцарел%' OR lower("name") LIKE '%чеддер%'
              OR lower("name") LIKE '%пармезан%' OR lower("name") LIKE '%дорблю%' THEN 360.0
            WHEN lower("name") LIKE '%соус%' THEN 300.0
            WHEN lower("name") LIKE '%тест%' OR lower("name") LIKE '%булоч%' OR lower("name") LIKE '%лепёш%' OR lower("name") LIKE '%лепеш%' THEN 280.0
            WHEN lower("name") LIKE '%рис%' THEN 130.0
            WHEN lower("name") LIKE '%куриц%' OR lower("name") LIKE '%котлет%' OR lower("name") LIKE '%говяж%'
              OR lower("name") LIKE '%пепперони%' OR lower("name") LIKE '%ветчин%' OR lower("name") LIKE '%бекон%' THEN 220.0
            WHEN lower("name") LIKE '%кревет%' OR lower("name") LIKE '%лосос%' OR lower("name") LIKE '%угор%' OR lower("name") LIKE '%краб%' THEN 125.0
            ELSE 30.0
        END AS calories_100
    FROM "MenuItemIngredient"
    WHERE "gramsPerReferenceServing" = 0
)
UPDATE "MenuItemIngredient" AS ingredient
SET
    "gramsPerReferenceServing" = profile.grams,
    "proteinPerReferenceServing" = round((profile.grams * profile.protein_100 / 100.0)::numeric, 2)::double precision,
    "fatPerReferenceServing" = round((profile.grams * profile.fat_100 / 100.0)::numeric, 2)::double precision,
    "carbsPerReferenceServing" = round((profile.grams * profile.carbs_100 / 100.0)::numeric, 2)::double precision,
    "caloriesPerReferenceServing" = round((profile.grams * profile.calories_100 / 100.0)::numeric, 2)::double precision
FROM ingredient_profiles AS profile
WHERE ingredient."id" = profile."id";
