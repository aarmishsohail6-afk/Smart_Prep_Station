import { getCachedSiteSettings } from "@/lib/db-cache";
import { FREE_SHIPPING_THRESHOLD } from "@/lib/constants";
import {
  SHIPPING_METHOD_SETTING_KEY,
  normalizeShippingMethod,
  type ShippingMethodSetting,
} from "@/lib/shipping-method";

/** The shipping method the admin has chosen (defaults to area-based, fixed fee Rs 350). */
export async function getShippingMethod(): Promise<ShippingMethodSetting> {
  const settings = await getCachedSiteSettings();
  return normalizeShippingMethod(settings[SHIPPING_METHOD_SETTING_KEY]);
}

/**
 * Free-shipping threshold set in Admin > Settings > Shipping ("shipping" settings group).
 * 0 = free shipping off. Falls back to the built-in default until an admin saves a value.
 */
export async function getFreeShippingThreshold(): Promise<number> {
  const settings = await getCachedSiteSettings();
  const raw = (settings.shipping as any)?.freeShippingThreshold;
  const n = Number(raw);
  if (raw === undefined || raw === null || !Number.isFinite(n) || n < 0) return FREE_SHIPPING_THRESHOLD;
  return Math.round(n);
}
