"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import Link from "next/link";
import { X, ShoppingBag, Check } from "lucide-react";
import { useCartStore } from "@/store/cart";
import { flyToBag } from "@/lib/flyToBag";
import type { BookOrigin } from "@/components/shop/bookScene";

export type { BookOrigin };

export interface BookshopItem {
  id: string;
  slug?: string;
  title: string;
  subtitle: string;
  board: string;
  price: number;
  spineColor: string;
  image?: string;
  pages?: number;
  excerpt: string;
  toc: string[];
  stock?: number;
}

interface OpenBookModalProps {
  book: BookshopItem | null;
  /** the on-screen book this one flew out of (its real 3D copy stays hidden while the reader is up) */
  origin?: BookOrigin | null;
  onClose: () => void;
}

const FORMATS = [
  { id: "paperback", label: "Paperback (90 gsm)", mult: 1 },
  { id: "spiral", label: "Lay-flat Spiral", mult: 1.15 },
  { id: "bundle", label: "Print + Annotated PDF", mult: 1.3 },
];

const RETURN_MS = 2600; // after an add-to-bag flight the shelf copy re-appears in its slot
const FLY = "transform 0.9s cubic-bezier(0.6, 0, 0.2, 1), opacity 0.9s cubic-bezier(0.6, 0, 0.2, 1)";

export default function OpenBookModal({ book, origin, onClose }: OpenBookModalProps) {
  const [format, setFormat] = useState("paperback");
  const [added, setAdded] = useState(false);
  const [on, setOn] = useState(false); // backdrop + book mounted in view
  const [open, setOpen] = useState(false); // cover swung open
  const [shutting, setShutting] = useState(false); // closing: the normal page stays until the cover has shut
  const addItem = useCartStore((s) => s.addItem);

  const flyRef = useRef<HTMLDivElement>(null);
  const coverRef = useRef<HTMLDivElement>(null);
  const timers = useRef<number[]>([]);
  const closing = useRef(false);
  const originRef = useRef<BookOrigin | null | undefined>(origin);
  originRef.current = origin;
  const later = (fn: () => void, ms: number) => {
    timers.current.push(window.setTimeout(fn, ms));
  };
  const clearTimers = () => {
    timers.current.forEach((t) => window.clearTimeout(t));
    timers.current = [];
  };

  useEffect(() => {
    setFormat("paperback");
    setAdded(false);
  }, [book?.id]);

  // transform that puts the (closed, centred) book exactly over the shelf book's rectangle
  const flipTo = useCallback((): string | null => {
    const fly = flyRef.current;
    const cover = coverRef.current;
    const o = originRef.current;
    if (!fly || !cover || !o) return null;
    const prev = fly.style.transform;
    fly.style.transform = "none";
    const c = cover.getBoundingClientRect();
    fly.style.transform = prev;
    if (!c.width || !c.height) return null;
    const r = o.rect();
    if (!r.width || !r.height) return null;
    const s = Math.max(0.05, r.height / c.height);
    const dx = r.left + r.width / 2 - (c.left + c.width / 2);
    const dy = r.top + r.height / 2 - (c.top + c.height / 2);
    return `translate(${dx}px, ${dy}px) scale(${s})`;
  }, []);

  // ---- open: the real book hides, the reader book takes its place and flies to centre
  useLayoutEffect(() => {
    clearTimers();
    closing.current = false;
    setShutting(false);
    setOn(false);
    setOpen(false);
    if (!book) return;
    const fly = flyRef.current;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    originRef.current?.hide(true);
    if (reduced || !fly) {
      setOn(true);
      setOpen(true);
      return;
    }
    const from = flipTo();
    fly.style.transition = "none";
    fly.style.transform = from ?? "translateY(36px) scale(0.84)";
    fly.style.opacity = from ? "1" : "0";
    void fly.offsetWidth; // commit the start pose
    const r1 = requestAnimationFrame(() => {
      setOn(true);
      fly.style.transition = FLY;
      fly.style.transform = "none";
      fly.style.opacity = "1";
      later(() => setOpen(true), from ? 650 : 350);
    });
    return () => {
      cancelAnimationFrame(r1);
      clearTimers();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [book?.id]);

  // ---- close: cover shuts, then the book flies back into its empty slot, then it is un-hidden
  const requestClose = useCallback(
    (after?: () => void, bagLand?: () => void) => {
      if (closing.current) return;
      closing.current = true;
      clearTimers();
      const fly = flyRef.current;
      const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      const o = originRef.current;
      const finish = () => {
        // add-to-bag: the slot stays empty while the book flies off, then it re-appears
        if (bagLand) window.setTimeout(() => o?.hide(false), RETURN_MS);
        else o?.hide(false);
        onClose();
        after?.();
      };
      if (reduced || !fly) {
        bagLand?.();
        return finish();
      }
      setShutting(true);
      setOpen(false); // beat 1: cover swings shut (1.1s)
      later(
        () => {
          if (bagLand) {
            // beat 2 (bag): the closed cover leaves the reader and arcs to the bag icon
            const front = coverRef.current?.querySelector<HTMLElement>(".ob-front") ?? null;
            const rect = (front ?? coverRef.current)?.getBoundingClientRect();
            const snap = o?.snapshot?.() ?? null;
            if (rect && rect.width > 0 && snap && snap.rect.height > 0) {
              // same flyer as the direct add: the 3D model render, sized to the closed cover
              const h = rect.height, w = (h * snap.rect.width) / snap.rect.height;
              const from = new DOMRect(rect.left + rect.width / 2 - w / 2, rect.top, w, h);
              flyToBag({ from, image: snap.url, model: true, onLand: bagLand });
            } else if (rect && rect.width > 0) {
              flyToBag({ from: rect, image: book?.image, color: book?.spineColor, onLand: bagLand });
            } else bagLand();
            setOn(false);
            fly.style.transition = "opacity 0.2s ease";
            fly.style.opacity = "0";
            later(finish, 260);
            return;
          }
          // beat 2: land on the shelf slot
          const to = flipTo();
          setOn(false);
          fly.style.transition = FLY;
          fly.style.transform = to ?? "translateY(36px) scale(0.84)";
          if (!to) fly.style.opacity = "0";
          later(finish, 880); // beat 3: un-hide the real book
        },
        bagLand ? (open ? 1120 : 150) : open ? 950 : 150
      );
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [onClose, flipTo, open, book]
  );

  useEffect(() => {
    if (!book) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") requestClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [book, requestClose]);

  useEffect(() => () => clearTimers(), []);

  if (!book) return null;

  const activeFormat = FORMATS.find((f) => f.id === format) || FORMATS[0];
  const computedPrice = Math.round(book.price * activeFormat.mult);

  const handleAdd = () => {
    if (closing.current) return;
    setAdded(true);
    // close the book, then fly it to the bag; the item lands (and the counter pops) on arrival
    requestClose(undefined, () =>
      addItem({
        id: `${book.id}-${activeFormat.id}`,
        productId: book.id,
        name: book.title,
        unitPrice: computedPrice,
        quantity: 1,
        image: book.image || "/images/placeholder.png",
        variant: activeFormat.label,
        stock: book.stock ?? 25,
      })
    );
  };

  const up = (d: number) => ({ ["--d" as string]: `${d}s` });

  return (
    <div
      className={`reader${on ? " is-on" : ""}${open ? " is-open" : ""}${shutting ? " is-closing" : ""}`}
      onClick={() => requestClose()}
      role="dialog"
      aria-modal="true"
      aria-label={book.title}
    >
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          requestClose();
        }}
        className="icon-btn-paper ob-x"
        aria-label="Close reader preview"
      >
        <X className="w-4 h-4" />
      </button>

      <div ref={flyRef} className="ob-fly" onClick={(e) => e.stopPropagation()}>
        <div className="ob-book">
          {/* Right page: the reading page */}
          <div className="ob-right">
            <p className="eyebrow ob-up" style={up(0.45)}>{book.board}</p>
            <h3 className="ob-title ob-up" style={up(0.52)}>{book.title}</h3>
            <p className="ob-sub ob-up" style={up(0.58)}>{book.subtitle}</p>
            <p className="ob-line ob-up" style={up(0.66)}>{book.excerpt}</p>

            {/* shown only where the inside cover isn't (small screens) */}
            <ul className="ob-toc ob-toc-m ob-up" style={up(0.72)}>
              {book.toc.map((item, idx) => (
                <li key={idx}>
                  <span className="mono">0{idx + 1}</span>
                  {item}
                </li>
              ))}
            </ul>

            <div className="ob-up" style={up(0.78)}>
              <p className="ob-cap">Binding &amp; format</p>
              <div className="ob-pills">
                {FORMATS.map((f) => {
                  const active = f.id === format;
                  return (
                    <button
                      key={f.id}
                      type="button"
                      onClick={() => setFormat(f.id)}
                      className={`ob-pill${active ? " is-active" : ""}`}
                    >
                      {f.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="ob-buy ob-up" style={up(0.9)}>
              <div>
                <span className="ob-cap" style={{ display: "block" }}>Edition price</span>
                <span className="ob-price mono">Rs {computedPrice.toLocaleString()}</span>
              </div>
              <div className="ob-buy-r">
                {book.slug && (
                  <Link href={`/products/${book.slug}`} className="uline" onClick={() => requestClose()}>
                    Full details
                  </Link>
                )}
                <button type="button" onClick={handleAdd} className="btn-paper">
                  {added ? (
                    <>
                      <Check className="w-4 h-4" />
                      Added to bag
                    </>
                  ) : (
                    <>
                      <ShoppingBag className="w-4 h-4" />
                      Add to bag
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>

          {/* The cover: hinged on the spine, swings open to reveal the endpaper */}
          <div ref={coverRef} className="ob-cover" aria-hidden="true">
            <div
              className="ob-front"
              style={{
                background: book.image
                  ? `${book.spineColor} url(${book.image}) center/cover no-repeat`
                  : book.spineColor,
              }}
            >
              <span className="ob-tape" />
            </div>
            <div className="ob-inside">
              <p className="ob-exlibris">
                <i className="serif">S</i>
                Smart Prep Station · Ex Libris
              </p>
              <p className="ob-cap" style={{ marginTop: "auto" }}>
                Inside this edition · {book.pages || 190} pages
              </p>
              <ul className="ob-toc">
                {book.toc.map((item, idx) => (
                  <li key={idx}>
                    <span className="mono">0{idx + 1}</span>
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
