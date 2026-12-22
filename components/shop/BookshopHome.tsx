"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import ProductBook from "@/components/catalog/ProductBook";
import { coverOf, modelOf } from "@/components/catalog/modelViewer";
import { preloadProduct } from "@/lib/preloadProduct";
import { warmImage, type ProductOpenSpec } from "@/components/shop/shelfBooks";
import "@/components/catalog/catalog.css";
import CatalogGrid, { type GridHandle } from "@/components/catalog/CatalogGrid";
import type { CardProduct } from "@/components/catalog/CatalogCard";
import { productTypeRank } from "@/lib/productOrder";
import BookArcHero from "@/components/shop/BookArcHero";
import OpenBookModal, { type BookOrigin, type BookshopItem } from "@/components/shop/OpenBookModal";
import BookShelves from "@/components/shop/BookShelves";
import CustomerPick from "@/components/shop/CustomerPick";
import VisitSection from "@/components/shop/VisitSection";
import { toast } from "sonner";
import type { LandingCfg } from "@/lib/landing-config";

const SPINE_PALETTE = [
  "#9C4A2F", // Terracotta accent
  "#B9A68A", // Spine default
  "#4A3D33", // Deep walnut
  "#5F6B56", // Sage olive
  "#7C5D43", // Warm umber
  "#3F4B57", // Slate ink
  "#8A6B4A", // Antique oak
];

const HERO_BOOKS: BookshopItem[] = [
  {
    id: "sps-english-past-papers",
    title: "English",
    subtitle: "Unsolved Past Papers",
    board: "AKU-EB · Grade IX–XII",
    price: 650,
    spineColor: "#3F4B57",
    image: "/images/covers/english.jpg",
    pages: 190,
    excerpt: "Every past question, left blank for you to answer.",
    toc: [
      "Reading comprehension papers",
      "Writing & composition papers",
      "Grammar and usage papers",
      "Year-wise unsolved sets",
    ],
  },
  {
    id: "sps-physics-past-papers",
    title: "Physics",
    subtitle: "Past Papers",
    board: "AKU-EB · Grade IX–X",
    price: 850,
    spineColor: "#4A3D33",
    image: "/images/covers/physics.jpg",
    pages: 190,
    excerpt: "Every past question, left blank for you to answer.",
    toc: [
      "Mechanics and forces",
      "Electricity and magnetism",
      "Waves, light and atomic physics",
      "Year-wise unsolved sets",
    ],
  },
  {
    id: "sps-urdu-past-papers",
    title: "Urdu",
    subtitle: "Unsolved Past Papers",
    board: "AKU-EB · Grade IX–XII",
    price: 950,
    spineColor: "#9C4A2F",
    image: "/images/covers/urdu.jpg",
    pages: 190,
    excerpt: "Every past question, left blank for you to answer.",
    toc: [
      "Comprehension and summary",
      "Composition and letters",
      "Grammar and idioms",
      "Year-wise unsolved sets",
    ],
  },
];

interface ApiBundle {
  id: string;
  name: string;
  slug: string;
  shortDescription?: string | null;
  regularPrice: number;
  salePrice?: number | null;
  modelUrl?: string | null;
  media?: { url: string; type?: string }[];
}

/** A bundle product from /api/products?isBundleDeal=true as a hero book: its own 3D model, opens its own product page. */
function bundleToHeroBook(p: ApiBundle, idx: number): BookshopItem {
  const slug: string = p.slug;
  const media = Array.isArray(p.media) ? p.media : [];
  const price = Number(p.salePrice ?? p.regularPrice) || 0;
  return {
    id: p.id,
    slug,
    title: p.name,
    subtitle: p.shortDescription || "Study bundle",
    board: "AKU-EB · Grade IX–XII",
    price,
    spineColor: SPINE_PALETTE[idx % SPINE_PALETTE.length],
    image: coverOf({ slug, media }),
    model: p.modelUrl || modelOf({ slug, media }),
    pages: 190,
    excerpt: p.shortDescription || "",
    toc: [],
  };
}

export default function BookshopHome({ config }: { config: LandingCfg }) {
  const router = useRouter();
  // "Our Products": real products from the same API the All Products page uses (/api/products).
  const [products, setProducts] = useState<CardProduct[]>([]);
  const productsGrid = useRef<GridHandle | null>(null);
  // Hero books = the live bundle products (they change when bundles are added, removed or re-ordered).
  const [heroBooks, setHeroBooks] = useState<BookshopItem[]>([]);
  // The catalogue's own product book (same opening/closing animation and product page as /products).
  const [productReader, setProductReader] = useState<ProductOpenSpec | null>(null);
  const openProduct = useCallback(
    (spec: ProductOpenSpec) => {
      if (productReader) return;
      // load the product and its cover first, so the book never opens with an empty cover
      Promise.all([preloadProduct(spec.slug), warmImage(spec.cover)]).then(([pre]) => {
        if (!pre) {
          router.push(`/products?open=${encodeURIComponent(spec.slug)}`);
          return;
        }
        setProductReader(spec);
      });
    },
    [productReader, router]
  );
  const [reader, setReader] = useState<{ book: BookshopItem; origin: BookOrigin | null } | null>(null);
  const openReader = (book: BookshopItem, origin?: BookOrigin) => setReader({ book, origin: origin ?? null });
  const [email, setEmail] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    let active = true;
    fetch("/api/products?limit=24&sort=newest")
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (!active) return;
        const list: CardProduct[] = d?.success && Array.isArray(d.data) ? d.data : [];
        setProducts(list);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  // Admin-chosen hero books (Admin > Landing page). Without any, the live bundle products are used.
  const customHero = useMemo<BookshopItem[]>(
    () =>
      config.hero.mode === "custom"
        ? config.hero.books
            .filter((b) => b.title && (b.model || b.cover))
            .map((b, i) => ({
              id: b.id,
              slug: b.slug || undefined,
              title: b.title,
              subtitle: "",
              board: "",
              price: 0,
              spineColor: SPINE_PALETTE[i % SPINE_PALETTE.length],
              image: b.cover || undefined,
              model: b.model || undefined,
              pages: 190,
              excerpt: "",
              toc: [],
            }))
        : [],
    [config.hero]
  );
  const useCustomHero = customHero.length > 0;

  useEffect(() => {
    if (useCustomHero) return;
    let live = true;
    fetch("/api/products?isBundleDeal=true&limit=12")
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (!live) return;
        const list: ApiBundle[] = d?.success && Array.isArray(d.data) ? d.data : [];
        // no bundles (or the request failed): keep the old three-cover arc so the hero is never empty
        setHeroBooks(list.length ? list.map(bundleToHeroBook) : HERO_BOOKS);
      })
      .catch(() => live && setHeroBooks(HERO_BOOKS));
    return () => { live = false; };
  }, [useCustomHero]);

  // The All Products page lists bundles first, then Past Papers, Notes, Model Papers, SLOs. Here the same
  // products are shown in a different order: one of each type in turn (Past Papers, Notes, Model Papers, SLOs,
  // other), non-bundles before bundles, so the landing page shows a mix. Eight are shown.
  const shelfProducts = useMemo(() => {
    const groups = new Map<number, CardProduct[]>();
    for (const p of products) {
      const k = productTypeRank(p) + (p.isBundleDeal ? 10 : 0);
      groups.set(k, [...(groups.get(k) ?? []), p]);
    }
    const queues = Array.from(groups.entries()).sort((a, b) => a[0] - b[0]).map(([, v]) => v);
    const out: CardProduct[] = [];
    while (out.length < 8 && queues.some((q) => q.length)) {
      for (const q of queues) {
        const next = q.shift();
        if (next && out.length < 8) out.push(next);
      }
    }
    return out;
  }, [products]);

  const handleNewsletter = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    setSubmitting(true);
    try {
      const res = await fetch("/api/newsletter", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.trim() }),
      });
      if (res.ok) {
        toast.success("Subscribed to bookshop dispatches");
        setEmail("");
      } else {
        toast.success("Added to our reading list");
        setEmail("");
      }
    } catch {
      toast.success("Added to our reading list");
      setEmail("");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      {/* 1. Interactive 3D Book Arc Hero */}
      <BookArcHero
        books={useCustomHero ? customHero : heroBooks}
        text={config.hero}
        onOpenBook={(book, origin) =>
          book.slug
            ? openProduct({ slug: book.slug, title: book.title, cover: book.image, model: book.model, origin })
            : useCustomHero
            ? undefined
            : openReader(book, origin)
        }
      />

      {/* Oak shelf ledge */}
      <div className="oak-ledge" aria-hidden="true" />

      {/* 2. Shelf by shelf: Past Papers, Notes, SLOs (3D books) */}
      <BookShelves config={config.shelves} onOpenProduct={openProduct} />

      {/* 2b. Customer review pick */}
      {config.testimonials.map((t) => (
        <CustomerPick key={t.id} t={t} onOpenProduct={openProduct} />
      ))}

      {/* 3. Selected Editions Grid */}
      <section
        className="paper-section"
        style={{ background: "var(--paper-bg)" }}
        aria-labelledby="editions-heading"
      >
        <div className="max-w-[1360px] mx-auto">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <div>
              <p className="eyebrow">From the Shelves</p>
              <h2
                id="editions-heading"
                className="serif mt-2"
                style={{
                  fontSize: "clamp(28px, 3.6vw, 44px)",
                  lineHeight: 1.06,
                  letterSpacing: "-0.02em",
                }}
              >
                Our <em>Products</em>
              </h2>
            </div>
            <Link href="/products" className="uline self-start sm:self-auto">
              Browse all products →
            </Link>
          </div>

          {shelfProducts.length > 0 && (
            <div className="cg-root" style={{ minHeight: 0, background: "none" }}>
              <CatalogGrid
                products={shelfProducts}
                handleRef={productsGrid}
                onOpen={(p) =>
                  openProduct({
                    slug: p.slug,
                    title: p.name,
                    cover: coverOf(p),
                    model: modelOf(p),
                    origin: productsGrid.current?.originFor(p.slug) ?? null,
                  })
                }
              />
            </div>
          )}
        </div>
      </section>

      <VisitSection />

      {/* 5. Bookshop Dispatches (Newsletter) */}
      <section
        className="paper-section"
        style={{ background: "var(--paper-bg)", borderBottom: 0 }}
        aria-label="Bookshop dispatches"
      >
        <div
          className="max-w-3xl mx-auto text-center p-8 sm:p-12 rounded-2xl"
          style={{
            background: "var(--page)",
            border: "1px solid var(--line)",
            boxShadow: "0 20px 44px -26px rgba(var(--shadow-warm), 0.25)",
          }}
        >
          <p className="eyebrow">Stay in the Loop</p>
          <h2
            className="serif mt-2"
            style={{
              fontSize: "clamp(26px, 3vw, 36px)",
              lineHeight: 1.1,
            }}
          >
            Fresh Study Resources, Straight to Your Inbox
          </h2>
          <p className="mt-3 text-sm mx-auto" style={{ color: "var(--dim)", maxWidth: "44ch" }}>
            Get updates on new past papers, notes, booklets, and exclusive offers delivered directly to your email.
          </p>

          <form
            onSubmit={handleNewsletter}
            className="mt-6 flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-3 max-w-md mx-auto"
          >
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="student_name@gmail.com"
              aria-label="Email address"
              className="flex-1 h-[46px] px-4 rounded-full text-sm outline-none transition-colors"
              style={{
                background: "var(--paper-bg)",
                color: "var(--ink)",
                border: "1px solid var(--i15)",
              }}
            />
            <button
              type="submit"
              disabled={submitting}
              className="btn-paper"
            >
              {submitting ? "Joining..." : "Subscribe"}
            </button>
          </form>
        </div>
      </section>

      {/* Open Book Reader Modal */}
      <OpenBookModal book={reader?.book ?? null} origin={reader?.origin} onClose={() => setReader(null)} />

      {/* The catalogue's product book. Zero-size wrapper: it only supplies the catalogue's CSS variables. */}
      {productReader && (
        <div className="cg-root" style={{ minHeight: 0, height: 0, overflow: "visible", background: "none" }}>
          <div className="bk" style={{ padding: 0, margin: 0, maxWidth: "none" }}>
            <ProductBook
              key={productReader.slug + (productReader.preselect ? JSON.stringify(productReader.preselect) : "")}
              slug={productReader.slug}
              title={productReader.title}
              cover={productReader.cover}
              model={productReader.model}
              origin={productReader.origin}
              preselect={productReader.preselect}
              onClose={() => setProductReader(null)}
            />
          </div>
        </div>
      )}
    </>
  );
}
