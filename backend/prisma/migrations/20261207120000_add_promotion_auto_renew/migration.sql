ALTER TABLE "Promotion"
ADD COLUMN "autoRenew" BOOLEAN NOT NULL DEFAULT false;

-- Existing promotions were the seeded recurring campaign. Preserve it as
-- renewable while keeping future promotions one-off by default.
UPDATE "Promotion"
SET "autoRenew" = true;
