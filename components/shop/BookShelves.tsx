"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import FadeIn from "@/components/shop/FadeIn";
import BookStage from "@/components/shop/BookStage";
import { preloadProduct } from "@/lib/preloadProduct";
import type { ProductOpenSpec } from "@/components/shop/shelfBooks";
import type { BookOrigin } from "@/components/shop/bookScene";
import type { ShelvesCfg } from "@/lib/landing-config";

/**
 * Shelf by shelf: the shelves, their books and their texts come from Admin > Landing page.
 * A book opens its shelf's product (same page, price and variants as /products), with the book's variant chosen.
 */
export default function BookShelves({ config, onOpenProduct }: { config: ShelvesCfg; onOpenProduct: (spec: ProductOpenSpec) => void }) {
  // live price of each shelf's product (also warms the cache the book opens from)
  const [prices, setPrices] = useState<Record<string, number>>({});
  const slugKey = config.shelves.map((k) => k.slug).join("|");
  useEffect(() => {
    let live = true;
    Array.from(new Set(config.shelves.map((k) => k.slug).filter(Boolean))).forEach((slug) =>
      preloadProduct(slug).then((p) => {
        if (!live || !p) return;
        const price = Number(p.data?.salePrice ?? p.data?.regularPrice);
        if (price) setPrices((m) => ({ ...m, [slug]: price }));
      })
    );
    return () => { live = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [slugKey]);

  const rows = useMemo(
    () =>
      config.shelves
        .map((k) => ({ ...k, books: k.books.filter((b) => b.model || b.cover) }))
        .filter((k) => k.books.length > 0)
        .map((k) => ({ ...k, items: k.books.map((b) => ({ cover: b.cover, model: b.model || undefined })) })),
    [config.shelves]
  );
  if (!rows.length) return null;

  return (
    <section className="paper-section" aria-labelledby="shelves-heading" id="shelves">
      <div className="max-w-[1360px] mx-auto">
        {config.eyebrow && <p className="eyebrow">{config.eyebrow}</p>}
        <FadeIn as="h2" id="shelves-heading" className="serif mt-2 mb-12" style={{ fontSize: "clamp(34px,4.2vw,64px)", lineHeight: 1, letterSpacing: "-0.02em" }}>
          {config.heading} <em>{config.headingEm}</em>
        </FadeIn>
        {rows.map((r) => (
          <div key={r.id} className="bs-row">
            <div>
              <p className="eyebrow">{r.eyebrow}</p>
              <h3 className="serif" style={{ fontSize: "clamp(30px,3.4vw,48px)", lineHeight: 1, margin: "10px 0" }}>
                {r.lead} <em>{r.tail}</em>
              </h3>
              <p style={{ color: "var(--dim)", fontSize: 14, marginBottom: 14 }}>{r.blurb}</p>
              {r.linkLabel && <Link href={r.linkHref || "/products"} className="uline">{r.linkLabel}</Link>}
            </div>
            <BookStage
              mode="shelf"
              items={r.items}
              labels={r.books.map((b) => b.title)}
              tips={r.books.map((b) => ({
                eyebrow: r.tipEyebrow,
                title: b.title,
                meta: prices[r.slug] ? `Rs ${prices[r.slug].toLocaleString()}` : "",
              }))}
              onPick={(i: number, origin: BookOrigin) => {
                const b = r.books[i];
                if (!r.slug) return;
                onOpenProduct({
                  slug: r.slug,
                  title: b.title,
                  cover: b.cover,
                  model: b.model || undefined,
                  origin,
                  preselect: b.variantValue ? { [r.variantGroup || "Subject"]: b.variantValue } : undefined,
                });
              }}
            />
          </div>
        ))}
      </div>
    </section>
  );
}
