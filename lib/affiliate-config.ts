/** Single source of truth for the affiliate programme. */
export const AFFILIATE_COOKIE_KEY = "affiliate_ref";
export const AFFILIATE_COOKIE_DAYS = 14;
export const AFFILIATE_COOKIE_MS = AFFILIATE_COOKIE_DAYS * 24 * 60 * 60 * 1000;
export const AFFILIATE_COMMISSION_RATE = 2.5; // percent

/**
 * Cookie value format: CODE:SLUG:TIMESTAMP_MS (older cookies are CODE:SLUG, without a timestamp).
 * Returns null if the cookie is malformed or older than the cookie window.
 */
export function parseAffiliateCookie(raw: string | null | undefined, now = Date.now()) {
  if (!raw) return null;
  const [code, slug, ts] = raw.split(":");
  if (!code || !slug) return null;
  if (ts) {
    const t = Number(ts);
    if (!Number.isFinite(t) || now - t > AFFILIATE_COOKIE_MS) return null; // expired: enforced on the server too
  }
  return { code, slug };
}
