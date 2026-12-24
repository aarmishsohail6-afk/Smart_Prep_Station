"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ArrowRight, ShoppingBag } from "lucide-react";
import { useUIStore } from "@/store/ui";
import { useCartStore, type CartItem } from "@/store/cart";
import { useFreeShippingThreshold } from "@/lib/useFreeShippingThreshold";
import { formatPrice } from "@/lib/utils";
import { useHydrated } from "@/components/shop/useHydrated";

const SPINES = ["#4A3D33", "#3F4B57", "#5F6B56", "#7C5D43", "#9C4A2F", "#6B4A3A"];
const MAX_SPINES = 5;

const hash = (s: string) => {
  let h = 7;
  for (const ch of s) h = (h * 29 + ch.charCodeAt(0)) % 9973;
  return h;
};

export default function BookshopCartDrawer() {
  const isOpen = useUIStore((s) => s.isCartOpen);
  const closeCart = useUIStore((s) => s.closeCart);
  const { items, removeItem, updateQuantity, setBuyNowItem } = useCartStore();
  const hydrated = useHydrated();
  const openedAt = useRef(0);
  const [gen, setGen] = useState(0);
  const order = useRef<string[]>([]);

  useEffect(() => {
    if (isOpen) {
      openedAt.current = Date.now();
      setGen((g) => g + 1); // replay the stack drop every time the drawer opens
    }
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && close();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen]);

  const close = () => {
    closeCart();
    setBuyNowItem(null);
  };

  const list: CartItem[] = hydrated ? items : [];
  const count = list.reduce((n, i) => n + i.quantity, 0);
  const subtotal = list.reduce((n, i) => n + i.unitPrice * i.quantity, 0);
  const freeThreshold = useFreeShippingThreshold();
  const toFree = freeThreshold - subtotal;
  const progress = freeThreshold > 0 ? Math.min(100, (subtotal / freeThreshold) * 100) : 0;

  // one spine per copy, remembered in the order it was added: the newest book always goes on top
  const copies = list.flatMap((it) =>
    Array.from({ length: Math.min(it.quantity, MAX_SPINES) }, (_, n) => ({ it, n, k: `${it.id}#${n}` }))
  );
  const live = new Set(copies.map((c) => c.k));
  order.current = order.current.filter((k) => live.has(k));
  copies.forEach((c) => {
    if (!order.current.includes(c.k)) order.current.push(c.k);
  });
  const byKey = new Map(copies.map((c) => [c.k, c]));
  const spines = order.current
    .map((k) => byKey.get(k)!)
    .reverse() // newest first = top of the stack
    .slice(0, MAX_SPINES);
  const justOpened = isOpen && Date.now() - openedAt.current < 900;

  return (
    <div className={`bd${isOpen ? " is-open" : ""}`} aria-hidden={!isOpen}>
      <div className="bd-veil" onClick={close} />
      <aside className="bd-panel" role="dialog" aria-label="Your bag">
        <div className="bd-head">
          <h2 className="serif">
            Your bag {count > 0 && <small>({count})</small>}
          </h2>
          <button type="button" className="bd-close" onClick={close}>
            Close
          </button>
        </div>

        {list.length === 0 ? (
          <div className="bd-empty">
            <div className="bd-empty-icon" aria-hidden="true">
              <ShoppingBag strokeWidth={1.4} />
            </div>
            <p className="serif">Your bag is empty.</p>
            <span className="bd-empty-sub">Products you add will be stacked here, ready for checkout.</span>
            <Link href="/products" className="bd-empty-cta" onClick={close}>
              Browse products <ArrowRight size={16} />
            </Link>
          </div>
        ) : (
          <>
            {/* the stack: it is only as tall as its books; each new copy drops in on top and
                everything below slides down to make room */}
            <div key={gen} className="bd-stack" aria-hidden="true">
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
                      ["--d" as string]: `${justOpened ? 380 + (spines.length - 1 - idx) * 90 : 0}ms`,
                      ["--sc" as string]: SPINES[hash(it.productId) % SPINES.length],
                      width: `${68 + (h % 5)}%`,
                    }}
                  >
                    <span className="bd-st"><span>{it.name}</span></span>
                  </div>
                  </div>
                );
              })}
            </div>

            <div className="bd-items">
              {list.map((it) => (
                <div key={it.id} className="bd-item">
                  <div className="bd-cov" style={{ background: SPINES[hash(it.productId) % SPINES.length] }}>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={it.image} alt="" />
                  </div>
                  <div className="bd-info">
                    <div className="bd-row">
                      <h3 className="serif">{it.name}</h3>
                      <span className="bd-price">{formatPrice(it.unitPrice * it.quantity)}</span>
                    </div>
                    {it.variant && <p className="bd-var">{it.variant}</p>}
                    <div className="bd-row bd-ctl">
                      <div className="bd-qty">
                        <button
                          type="button"
                          aria-label="Decrease quantity"
                          onClick={() => (it.quantity <= 1 ? removeItem(it.id) : updateQuantity(it.id, it.quantity - 1))}
                        >
                          −
                        </button>
                        <span>{it.quantity}</span>
                        <button
                          type="button"
                          aria-label="Increase quantity"
                          onClick={() => updateQuantity(it.id, it.quantity + 1)}
                        >
                          +
                        </button>
                      </div>
                      <button type="button" className="uline" onClick={() => removeItem(it.id)}>
                        Remove
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <div className="bd-foot">
              {freeThreshold > 0 && (
                <>
                  <p className="bd-free">
                    {toFree > 0 ? (
                      <>
                        Add <b>{formatPrice(toFree)}</b> more for free delivery
                      </>
                    ) : (
                      "Free delivery on this order"
                    )}
                  </p>
                  <div className="bd-bar">
                    <i style={{ width: `${progress}%` }} />
                  </div>
                </>
              )}
              <div className="bd-sub">
                <span>Subtotal</span>
                <span>{formatPrice(subtotal)}</span>
              </div>
              <p className="bd-note">Taxes and shipping worked out at checkout.</p>
              <Link href="/checkout" className="bd-checkout" onClick={close}>
                Checkout <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </>
        )}
      </aside>
    </div>
  );
}
