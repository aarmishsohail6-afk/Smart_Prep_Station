/**
 * Shipping method setting (shared by client and server; no server-only imports).
 *
 *  AREA_BASED -> fee depends on the delivery area chosen (area list / CSV in
 *                Admin > Settings > Shipping). This is the original behaviour.
 *  FIXED      -> one flat fee for every order. The customer still picks a
 *                delivery area and pins a map location, but the area list does
 *                not show per-area prices.
 *
 * Express delivery (optional paid upgrade at checkout) is configured here too:
 * admin can switch it on/off and change its fee.
 */
export type ShippingMode = "AREA_BASED" | "FIXED";

export interface ShippingMethodSetting {
  mode: ShippingMode;
  fixedFee: number;
  expressEnabled: boolean;
  expressFee: number;
}

export const SHIPPING_METHOD_SETTING_KEY = "shippingMethod";
export const DEFAULT_FIXED_SHIPPING_FEE = 350;
export const DEFAULT_EXPRESS_FEE = 100;
export const MAX_FIXED_SHIPPING_FEE = 100000;

export const DEFAULT_SHIPPING_METHOD: ShippingMethodSetting = {
  mode: "AREA_BASED",
  fixedFee: DEFAULT_FIXED_SHIPPING_FEE,
  expressEnabled: true,
  expressFee: DEFAULT_EXPRESS_FEE,
};

function cleanFee(v: unknown, fallback: number): number {
  const n = Number(v);
  return Number.isFinite(n) && n >= 0 && n <= MAX_FIXED_SHIPPING_FEE ? Math.round(n) : fallback;
}

/** Coerce whatever is stored in the DB into a valid setting. */
export function normalizeShippingMethod(v: unknown): ShippingMethodSetting {
  const o = (v && typeof v === "object" ? v : {}) as Record<string, unknown>;
  return {
    mode: o.mode === "FIXED" ? "FIXED" : "AREA_BASED",
    fixedFee: cleanFee(o.fixedFee, DEFAULT_FIXED_SHIPPING_FEE),
    expressEnabled: o.expressEnabled === false ? false : true,
    expressFee: cleanFee(o.expressFee, DEFAULT_EXPRESS_FEE),
  };
}
