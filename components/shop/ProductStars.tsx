import { Star } from "lucide-react";

const VALUES = [4, 4.5, 5];
const GOLD = "#d99a2b";

/** Looks random per product, but stays the same on every visit. */
export function productRating(id: string) {
  let h = 0;
  for (const c of id) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  return VALUES[h % VALUES.length];
}

/** Outline stars with a gold fill clipped to the rating, so 4.5 shows a half star. */
export default function ProductStars({ id, size = 16 }: { id: string; size?: number }) {
  const rating = productRating(id);
  return (
    <span role="img" aria-label={`${rating} out of 5 stars`} style={{ display: "inline-flex", alignItems: "center", gap: 3, margin: 0, lineHeight: 0 }}>
      {[1, 2, 3, 4, 5].map((n) => {
        const fill = Math.max(0, Math.min(1, rating - n + 1));
        return (
          <span key={n} aria-hidden="true" style={{ position: "relative", display: "inline-block", width: size, height: size, margin: 0, flex: "none" }}>
            <Star size={size} strokeWidth={1.5} color={GOLD} style={{ position: "absolute", inset: 0 }} />
            {fill > 0 && (
              <span style={{ position: "absolute", top: 0, left: 0, height: size, margin: 0, overflow: "hidden", width: fill * size }}>
                <Star size={size} strokeWidth={1.5} color={GOLD} fill={GOLD} style={{ display: "block", maxWidth: "none" }} />
              </span>
            )}
          </span>
        );
      })}
    </span>
  );
}
