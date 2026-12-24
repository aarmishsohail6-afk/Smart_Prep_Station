import { prisma } from "@/lib/prisma";
import { FREE_SHIPPING_THRESHOLD } from "@/lib/constants";
import {
  SHIPPING_METHOD_SETTING_KEY,
  normalizeShippingMethod,
  type ShippingMethodSetting,
} from "@/lib/shipping-method";

/**
 * Shipping settings are read straight from the database (one tiny indexed row each),
 * NOT through the in-memory settings cache: that cache lives per server instance, so on
 * serverless hosting a save in the admin would only clear one instance and orders could be
 * priced with an outdated value for up to an hour.
 */
async function readSetting(key: string): Promise<unknown> {
  const row = await prisma.siteSettings.findUnique({ where: { key }, select: { value: true } });
  return row?.value;
}

/** The shipping method the admin has chosen (defaults to area-based, fixed fee Rs 350). */
export async function getShippingMethod(): Promise<ShippingMethodSetting> {
  return normalizeShippingMethod(await readSetting(SHIPPING_METHOD_SETTING_KEY));
}

/**
 * Free-shipping threshold set in Admin > Settings > Shipping ("shipping" settings group).
 * 0 = free shipping off. Falls back to the built-in default until an admin saves a value.
 */
export async function getFreeShippingThreshold(): Promise<number> {
  const shipping = (await readSetting("shipping")) as Record<string, unknown> | null | undefined;
  const raw = shipping && typeof shipping === "object" ? shipping.freeShippingThreshold : undefined;
  const n = Number(raw);
  if (raw === undefined || raw === null || raw === "" || !Number.isFinite(n) || n < 0) return FREE_SHIPPING_THRESHOLD;
  return Math.round(n);
}
