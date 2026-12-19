-- Precise delivery pin picked on the map at checkout (all optional)
ALTER TABLE "order_addresses" ADD COLUMN IF NOT EXISTS "latitude" DOUBLE PRECISION;
ALTER TABLE "order_addresses" ADD COLUMN IF NOT EXISTS "longitude" DOUBLE PRECISION;
ALTER TABLE "order_addresses" ADD COLUMN IF NOT EXISTS "mapAddress" TEXT;
