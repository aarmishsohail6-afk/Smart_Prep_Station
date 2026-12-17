import { Star } from "lucide-react";

const VALUES = [4, 4.5, 5];

/** Looks random per product, but stays the same on every visit. */
export function productRating(id: string) {
  let h = 0;
  for (const c of id) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  return VALUES[h % VALUES.length];
}

export default function ProductStars({ id, size = 16 }: { id: string; size?: number }) {
  const rating = productRating(id);
  return (
    <span role="img" aria-label={`${rating} out of 5 stars`} style={{ display: "inline-flex", gap: 2 }}>
      {[1, 2, 3, 4, 5].map((n) => (
        <span key={n} style={{ position: "relative", width: size, height: size }}>
          <Star size={size} color="#d99a2b" style={{ position: "absolute" }} />
          <span style={{ position: "absolute", overflow: "hidden", width: Math.max(0, Math.min(1, rating - n + 1)) * size }}>
            <Star size={size} color="#d99a2b" fill="#d99a2b" />
          </span>
        </span>
      ))}
    </span>
  );
}
