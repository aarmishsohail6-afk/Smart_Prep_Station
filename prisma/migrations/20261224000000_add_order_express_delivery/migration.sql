-- Express delivery chosen at checkout (Rs 100 is included in shippingCost)
ALTER TABLE "orders" ADD COLUMN IF NOT EXISTS "isExpress" BOOLEAN NOT NULL DEFAULT false;
