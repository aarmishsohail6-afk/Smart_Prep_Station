// One place that builds the shipping address line used everywhere
// (checkout, emails, order pages, admin, invoice).
//
// Order: address, delivery area, city, country.
// A part is skipped when the address (or an earlier part) already contains it,
// so a Google Maps address ("..., Karachi, Pakistan") isn't repeated, while a
// typed address that lacks them still gets city and country appended.

export interface AddressParts {
  address?: string | null;
  areaName?: string | null;
  city?: string | null;
  country?: string | null;
}

function contains(haystack: string, needle: string): boolean {
  const esc = needle.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  return new RegExp(`(^|[^\\p{L}\\p{N}])${esc}(?![\\p{L}\\p{N}])`, "iu").test(haystack);
}

export function formatShippingAddress({ address, areaName, city, country }: AddressParts): string {
  const parts: string[] = [];
  const base = (address ?? "").trim().replace(/[,\s]+$/, "");
  if (base) parts.push(base);

  for (const p of [areaName, city, country]) {
    const t = (p ?? "").trim();
    if (t && !contains(parts.join(", "), t)) parts.push(t);
  }
  return parts.join(", ");
}
