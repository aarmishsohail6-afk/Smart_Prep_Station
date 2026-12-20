"use client";

import { useEffect, useRef, useState } from "react";
import CatalogCard, { type CardProduct } from "./CatalogCard";
import { coverOf, modelOf } from "./modelViewer";
import { mountCatalogBooks } from "./catalogScene";
import type { CardController } from "@/components/shop/cardScene";
import { coverFor } from "@/components/shop/shelfCovers";
import { useCartStore } from "@/store/cart";
import { useUIStore } from "@/store/ui";
import { flyToBag } from "@/lib/flyToBag";
import ShareModal from "@/components/shared/ShareModal";
import "./catalog.css";

/** After landing in the bag, the book re-appears in its tile after this long (same as the landing page). */
const RETURN_MS = 2600;

export interface GridHandle {
  /** where product `slug` stands on screen, and a switch to hide the tile's book while the opened book is shown */
  originFor: (slug: string) => { rect: () => DOMRect; hide: (h: boolean) => void; snapshot?: () => { url: string; rect: { left: number; top: number; width: number; height: number } } | null } | null;
}

/**
 * The landing page's "Our Products" mechanism: ONE shared WebGL canvas draws a 3D book over each card tile
 * (entrance turn-in, hover stands straight, fly to bag). Only the data is different: your products.
 */
export default function CatalogGrid({
  products,
  onOpen,
  handleRef,
}: {
  products: CardProduct[];
  onOpen: (p: CardProduct) => void;
  handleRef: { current: GridHandle | null };
}) {
  const addItem = useCartStore((s) => s.addItem);
  const openCart = useUIStore((s) => s.openCart);
  const hostRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const pics = useRef<(HTMLButtonElement | null)[]>([]);
  const ctl = useRef<CardController | null>(null);
  const timers = useRef<number[]>([]);
  const [fallback, setFallback] = useState(false);
  const [away, setAway] = useState<Record<string, boolean>>({});
  const [sharing, setSharing] = useState<CardProduct | null>(null);

  const sig = products.map((p) => `${p.id}|${coverOf(p) || ""}|${modelOf(p) || ""}`).join(",");
  useEffect(() => {
    const host = hostRef.current;
    const canvas = canvasRef.current;
    if (!host || !canvas) return;
    let dead = false;
    let c: CardController | null = null;
    setFallback(false);
    mountCatalogBooks({
      canvas,
      host,
      items: products.map((p, i) => ({
        cover: coverOf(p) || coverFor(p.slug),
        model: modelOf(p),
        title: p.name,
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

  useEffect(() => {
    handleRef.current = {
      originFor: (slug) => {
        const i = products.findIndex((p) => p.slug === slug);
        const c = ctl.current;
        if (i < 0 || !c) return null;
        const o = c.originFor(i);
        return { rect: () => { const r = o.rect(); return new DOMRect(r.left, r.top, r.width, r.height); }, hide: o.hide, snapshot: o.snapshot };
      },
    };
    return () => { handleRef.current = null; };
  });

  const add = (i: number) => {
    const p = products[i];
    if (away[p.id]) return;
    // Products that need a choice open the book so the shopper can pick.
    if (p.hasVariants) return onOpen(p);
    const c = ctl.current;
    const price = p.salePrice || p.regularPrice;
    const snap = c?.snapshot(i) ?? null; // the model, exactly as it stands in its tile
    setAway((a) => ({ ...a, [p.id]: true }));
    c?.setAway(i, true);
    const land = () => {
      addItem({ id: p.id, productId: p.id, name: p.name, unitPrice: price, quantity: 1, image: coverOf(p) || "" });
      openCart();
      timers.current.push(
        window.setTimeout(() => {
          c?.setAway(i, false);
          setAway((a) => ({ ...a, [p.id]: false }));
        }, RETURN_MS)
      );
    };
    if (snap) {
      const r = snap.rect;
      flyToBag({ from: new DOMRect(r.left, r.top, r.width, r.height), image: snap.url, model: true, onLand: land });
    } else land();
  };

  return (
    <div ref={hostRef} className="cg-grid">
      <canvas ref={canvasRef} className="cg-canvas" aria-hidden="true" />
      {products.map((p, i) => (
        <CatalogCard
          key={p.id}
          product={p}
          index={i}
          fallback={fallback}
          picRef={(el) => { pics.current[i] = el; }}
          away={!!away[p.id]}
          onHover={(on) => ctl.current?.setHover(i, on)}
          onOpen={() => onOpen(p)}
          onAdd={() => add(i)}
          onShare={() => setSharing(p)}
        />
      ))}
      <ShareModal
        isOpen={!!sharing}
        onClose={() => setSharing(null)}
        title={sharing ? `${sharing.name} — Smart Prep Station` : undefined}
        text={sharing ? `Check out ${sharing.name} on Smart Prep Station.` : undefined}
        url={sharing && typeof window !== "undefined" ? `${window.location.origin}/products?open=${encodeURIComponent(sharing.slug)}` : undefined}
      />
    </div>
  );
}
