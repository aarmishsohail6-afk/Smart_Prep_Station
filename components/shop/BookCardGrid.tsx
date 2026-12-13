"use client";

import { useEffect, useRef, useState } from "react";
import BookCard from "@/components/shop/BookCard";
import { mountCardBooks, type CardController } from "@/components/shop/cardScene";
import { useCartStore } from "@/store/cart";
import { flyToBag } from "@/lib/flyToBag";
import type { BookOrigin, BookshopItem } from "@/components/shop/OpenBookModal";

/** After landing in the bag, the book re-appears in its tile after this long. */
const RETURN_MS = 2600;
/** Same cover art as the shelf books; used when a product has no cover of its own. */
const SHELF_COVERS = ["/images/covers/physics.jpg", "/images/covers/english.jpg", "/images/covers/urdu.jpg"];

export default function BookCardGrid({
  books,
  onPreview,
}: {
  books: BookshopItem[];
  onPreview: (b: BookshopItem, origin?: BookOrigin) => void;
}) {
  const addItem = useCartStore((s) => s.addItem);
  const hostRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const pics = useRef<(HTMLDivElement | null)[]>([]);
  const pbs = useRef<(HTMLDivElement | null)[]>([]);
  const fronts = useRef<(HTMLDivElement | null)[]>([]);
  const ctl = useRef<CardController | null>(null);
  const timers = useRef<number[]>([]);
  const [fallback, setFallback] = useState(false);
  const [away, setAway] = useState<Record<string, boolean>>({});

  const sig = books.map((b) => `${b.id}|${b.image || ""}`).join(",");
  useEffect(() => {
    const host = hostRef.current;
    const canvas = canvasRef.current;
    if (!host || !canvas) return;
    let dead = false;
    let c: CardController | null = null;
    setFallback(false);
    mountCardBooks({
      canvas,
      host,
      items: books.map((b, i) => ({
        cover: b.image || SHELF_COVERS[i % SHELF_COVERS.length],
        title: b.title,
        color: b.spineColor,
        pages: b.pages,
        el: () => pics.current[i],
      })),
    })
      .then((k) => {
        if (dead) return k.dispose();
        c = ctl.current = k;
      })
      .catch(() => !dead && setFallback(true));
    return () => {
      dead = true;
      c?.dispose();
      ctl.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sig]);

  useEffect(() => () => timers.current.forEach((t) => window.clearTimeout(t)), []);

  const preview = (i: number) => {
    const b = books[i];
    const c = ctl.current;
    if (c) return onPreview(b, c.originFor(i));
    const pb = pbs.current[i];
    onPreview(
      b,
      pb
        ? {
            rect: () => {
              const r = pb.getBoundingClientRect();
              return { left: r.left, top: r.top, width: r.width, height: r.height };
            },
            hide: (h) => { pb.style.visibility = h ? "hidden" : ""; },
          }
        : undefined
    );
  };

  const add = (i: number) => {
    const b = books[i];
    if (away[b.id]) return;
    const c = ctl.current;
    const snap = c?.snapshot(i) ?? null; // the model, exactly as it stands in its tile
    const front = fronts.current[i];
    const fr = front?.getBoundingClientRect();
    setAway((a) => ({ ...a, [b.id]: true }));
    c?.setAway(i, true); // the book leaves its tile while the flyer carries it off
    const land = () => {
      addItem({
        id: b.id,
        productId: b.id,
        name: b.title,
        unitPrice: b.price,
        quantity: 1,
        image: b.image || "/images/placeholder.png",
        variant: "Paperback (90 gsm)",
        stock: b.stock ?? 25,
      });
      timers.current.push(
        window.setTimeout(() => {
          c?.setAway(i, false);
          setAway((a) => ({ ...a, [b.id]: false }));
        }, RETURN_MS)
      );
    };
    if (snap) {
      const r = snap.rect;
      flyToBag({ from: new DOMRect(r.left, r.top, r.width, r.height), image: snap.url, model: true, onLand: land });
    } else if (fr && front) {
      flyToBag({ from: fr, image: b.image, color: b.spineColor, onLand: land });
    } else land();
  };

  return (
    <div ref={hostRef} className="pcg grid grid-cols-2 lg:grid-cols-4 gap-x-4 gap-y-10 sm:gap-x-6">
      <canvas ref={canvasRef} className="pcg-canvas" aria-hidden="true" />
      {books.map((b, i) => (
        <BookCard
          key={b.id}
          book={b}
          index={i}
          fallback={fallback}
          picRef={(el) => { pics.current[i] = el; }}
          pbRef={(el) => { pbs.current[i] = el; }}
          frontRef={(el) => { fronts.current[i] = el; }}
          away={!!away[b.id]}
          onHover={(on) => ctl.current?.setHover(i, on)}
          onPreview={() => preview(i)}
          onAdd={() => add(i)}
        />
      ))}
    </div>
  );
}
