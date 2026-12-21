"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import FadeIn from "@/components/shop/FadeIn";
import BookStage from "@/components/shop/BookStage";
import { preloadProduct } from "@/lib/preloadProduct";
import {
  SHELF_KINDS,
  SHELF_SUBJECTS,
  shelfCover,
  shelfModel,
  type ProductOpenSpec,
} from "@/components/shop/shelfBooks";
import type { BookOrigin } from "@/components/shop/bookScene";

/**
 * Shelf by shelf: one shelf per study-material type, one 3D book per subject.
 * A book opens the real per-subject product (same page, same price, same variants as /products),
 * with that subject already chosen.
 */
export default function BookShelves({ onOpenProduct }: { onOpenProduct: (spec: ProductOpenSpec) => void }) {
  // live prices of the three per-subject products (also warms the cache the book opens from)
  const [prices, setPrices] = useState<Record<string, number>>({});
  useEffect(() => {
    let live = true;
    SHELF_KINDS.forEach((k) =>
      preloadProduct(k.slug).then((p) => {
        if (!live || !p) return;
        const price = Number(p.data?.salePrice ?? p.data?.regularPrice);
        if (price) setPrices((m) => ({ ...m, [k.slug]: price }));
      })
    );
    return () => { live = false; };
  }, []);

  const rows = useMemo(
    () =>
      SHELF_KINDS.map((k) => {
        const books = SHELF_SUBJECTS.map((s) => ({
          subject: s,
          title: `${s.label} — ${k.name}`,
          model: shelfModel(k.file, s.key),
          cover: shelfCover(k.file, s.key),
        }));
        return { ...k, books, items: books.map((b) => ({ cover: b.cover, model: b.model })) };
      }),
    []
  );

  return (
    <section className="paper-section" aria-labelledby="shelves-heading" id="shelves">
      <div className="max-w-[1360px] mx-auto">
        <p className="eyebrow">Shelf by shelf</p>
        <FadeIn as="h2" id="shelves-heading" className="serif mt-2 mb-12" style={{ fontSize: "clamp(34px,4.2vw,64px)", lineHeight: 1, letterSpacing: "-0.02em" }}>
          Walk the <em>shelves</em>
        </FadeIn>
        {rows.map((r) => (
          <div key={r.id} className="bs-row">
            <div>
              <p className="eyebrow">{r.eyebrow}</p>
              <h3 className="serif" style={{ fontSize: "clamp(30px,3.4vw,48px)", lineHeight: 1, margin: "10px 0" }}>
                {r.lead} <em>{r.tail}</em>
              </h3>
              <p style={{ color: "var(--dim)", fontSize: 14, marginBottom: 14 }}>{r.blurb}</p>
              <Link href="/products" className="uline">See all</Link>
            </div>
            <BookStage
              mode="shelf"
              items={r.items}
              labels={r.books.map((b) => b.title)}
              tips={r.books.map((b) => ({
                eyebrow: "AKU-EB · Grade IX–XII",
                title: b.title,
                meta: prices[r.slug] ? `Rs ${prices[r.slug].toLocaleString()}` : "",
              }))}
              onPick={(i: number, origin: BookOrigin) => {
                const b = r.books[i];
                onOpenProduct({
                  slug: r.slug,
                  title: b.title,
                  cover: b.cover,
                  model: b.model,
                  origin,
                  preselect: { Subject: b.subject.variant },
                });
              }}
            />
          </div>
        ))}
      </div>
    </section>
  );
}
