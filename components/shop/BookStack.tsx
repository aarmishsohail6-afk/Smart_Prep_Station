"use client";

/* The bag drawer's book stack, reused: same classes (bookshop.css), same order, same drop animation. */

const SPINES = ["#4A3D33", "#3F4B57", "#5F6B56", "#7C5D43", "#9C4A2F", "#2F3A5C"];
const MAX_SPINES = 5;

const hash = (s: string) => {
  let h = 7;
  for (const ch of s) h = (h * 29 + ch.charCodeAt(0)) % 9973;
  return h;
};
/** "Physics — Past Papers" -> "Physics" */
const subjectOf = (name: string) => name.split(/\s[—–-]\s/)[0].trim();

type StackItem = { id: string; productId: string; name: string; quantity: number };

export default function BookStack({ items }: { items: StackItem[] }) {
  // one spine per copy, newest on top
  const spines = items
    .flatMap((it) =>
      Array.from({ length: Math.min(it.quantity, MAX_SPINES) }, (_, n) => ({ it, n }))
    )
    .reverse()
    .slice(0, MAX_SPINES);

  if (spines.length === 0) return null;

  return (
    <div className="bd-stack" aria-hidden="true">
      {spines.map(({ it, n }, idx) => {
        const h = hash(`${it.id}${n}`);
        const x = ((h % 17) - 8) * 0.7;
        const r = (((h >> 3) % 9) - 4) * 0.2;
        return (
          <div key={`${it.id}#${n}`} className="bd-slot" style={{ zIndex: 20 - idx }}>
            <div
              className="bd-spine"
              style={{
                ["--x" as string]: `${x}px`,
                ["--r" as string]: `${r}deg`,
                ["--d" as string]: `${(spines.length - 1 - idx) * 90}ms`,
                ["--sc" as string]: SPINES[hash(it.productId) % SPINES.length],
                width: `${68 + (h % 5)}%`,
              }}
            >
              <span className="bd-tape">{subjectOf(it.name)}</span>
              <span className="bd-st">{it.name}</span>
            </div>
          </div>
        );
      })}
    </div>
  );
}
