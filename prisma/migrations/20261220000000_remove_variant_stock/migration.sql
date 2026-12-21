-- Products are unlimited: stock tracking is removed entirely.
DROP INDEX IF EXISTS "product_variants_stock_idx";
ALTER TABLE "product_variants" DROP COLUMN IF EXISTS "stock";
