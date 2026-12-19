-- Delivery area (e.g. "Baldia Town") saved with the order address
ALTER TABLE "order_addresses" ADD COLUMN IF NOT EXISTS "areaName" TEXT;
