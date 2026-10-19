ALTER TABLE "OrderCollection"
  ADD COLUMN "proteinPer100g" DOUBLE PRECISION,
  ADD COLUMN "fatPer100g" DOUBLE PRECISION,
  ADD COLUMN "carbsPer100g" DOUBLE PRECISION,
  ADD COLUMN "caloriesPer100g" DOUBLE PRECISION,
  ADD COLUMN "proteinPerServing" DOUBLE PRECISION,
  ADD COLUMN "fatPerServing" DOUBLE PRECISION,
  ADD COLUMN "carbsPerServing" DOUBLE PRECISION,
  ADD COLUMN "caloriesPerServing" DOUBLE PRECISION;

UPDATE "OrderCollection"
SET "proteinPer100g" = 9.2,
    "fatPer100g" = 8.7,
    "carbsPer100g" = 24.5,
    "caloriesPer100g" = 213,
    "proteinPerServing" = 23,
    "fatPerServing" = 21.8,
    "carbsPerServing" = 61.3,
    "caloriesPerServing" = 533
WHERE "slug" = 'dinner-for-two';

UPDATE "OrderCollection"
SET "proteinPer100g" = 11.1,
    "fatPer100g" = 12.7,
    "carbsPer100g" = 23.4,
    "caloriesPer100g" = 252,
    "proteinPerServing" = 27.8,
    "fatPerServing" = 31.8,
    "carbsPerServing" = 58.5,
    "caloriesPerServing" = 631
WHERE "slug" = 'party-evening';

UPDATE "OrderCollection"
SET "proteinPer100g" = 10.3,
    "fatPer100g" = 8.9,
    "carbsPer100g" = 26.5,
    "caloriesPer100g" = 227,
    "proteinPerServing" = 20.6,
    "fatPerServing" = 17.8,
    "carbsPerServing" = 53,
    "caloriesPerServing" = 454
WHERE "slug" = 'breakfast-for-week';

UPDATE "OrderCollection"
SET "proteinPer100g" = 11.8,
    "fatPer100g" = 10.5,
    "carbsPer100g" = 19.2,
    "caloriesPer100g" = 219,
    "proteinPerServing" = 29.5,
    "fatPerServing" = 26.3,
    "carbsPerServing" = 48,
    "caloriesPerServing" = 546
WHERE "slug" = 'after-workout';

UPDATE "OrderCollection"
SET "proteinPer100g" = 10.7,
    "fatPer100g" = 9.8,
    "carbsPer100g" = 27.6,
    "caloriesPer100g" = 241,
    "proteinPerServing" = 26.8,
    "fatPerServing" = 24.5,
    "carbsPerServing" = 69,
    "caloriesPerServing" = 603
WHERE "slug" = 'office-lunch';
