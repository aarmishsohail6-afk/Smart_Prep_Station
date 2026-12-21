"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import ProductBook from "@/components/catalog/ProductBook";
import { coverOf, modelOf } from "@/components/catalog/modelViewer";
import { preloadProduct } from "@/lib/preloadProduct";
import { warmImage, type ProductOpenSpec } from "@/components/shop/shelfBooks";
import "@/components/catalog/catalog.css";
import BookCardGrid from "@/components/shop/BookCardGrid";
import { coverFor } from "@/components/shop/shelfCovers";
import BookArcHero from "@/components/shop/BookArcHero";
import OpenBookModal, { type BookOrigin, type BookshopItem } from "@/components/shop/OpenBookModal";
import BookShelves from "@/components/shop/BookShelves";
import CustomerPick from "@/components/shop/CustomerPick";
import VisitSection from "@/components/shop/VisitSection";
import { toast } from "sonner";

interface ApiProduct {
  id: string;
  name: string;
  slug: string;
  price: number;
  compareAtPrice?: number | null;
  images: string[];
  description?: string | null;
  isFeatured?: boolean;
  isBestSeller?: boolean;
  isBundleDeal?: boolean;
  category?: { name: string; slug: string } | null;
}

interface ApiCategory {
  id: string;
  name: string;
  slug: string;
  _count?: { products: number };
}

const SPINE_PALETTE = [
  "#9C4A2F", // Terracotta accent
  "#B9A68A", // Spine default
  "#4A3D33", // Deep walnut
  "#5F6B56", // Sage olive
  "#7C5D43", // Warm umber
  "#3F4B57", // Slate ink
  "#8A6B4A", // Antique oak
];

const CURATED_FALLBACK_BOOKS: BookshopItem[] = [
  {
    id: "sps-pak-studies-2059",
    title: "Pakistan Studies 2059 — Annotated Edition",
    subtitle: "Paper 1 & 2 · Examiner Commentary & Source Maps",
    board: "Cambridge O-Level",
    price: 1850,
    spineColor: "#9C4A2F",
    pages: 312,
    excerpt:
      "Every fourteen-mark response broken into structured historical judgements, paired with clear topographical plates.",
    toc: [
      "1857–1947 Constitutional Milestones",
      "Ideology & Early Ministries (1947–1958)",
      "Topography, Climate & Water Resources",
      "10-Year Solved Past Papers (2015–2025)",
    ],
  },
  {
    id: "sps-islamiyat-2058",
    title: "Islamiyat 2058 — Primary Texts & Notes",
    subtitle: "Surah Passages, Hadith Chains & Thematic Guides",
    board: "Cambridge O-Level",
    price: 1650,
    spineColor: "#B9A68A",
    pages: 276,
    excerpt:
      "Side-by-side Arabic passages, crisp contextual commentary, and marking-scheme anchors for rapid revision.",
    toc: [
      "Major Themes of the Quran (Passages 1–15)",
      "Life & Importance of the Prophet (PBUH)",
      "Rightly Guided Caliphs — Comparative Tables",
      "Examiner Pitfalls & High-Scoring Structures",
    ],
  },
  {
    id: "sps-physics-9702",
    title: "A-Level Physics 9702 — Mechanics & Fields",
    subtitle: "Worked Derivations & Paper 4 Long-Form Drills",
    board: "Cambridge A-Level",
    price: 2250,
    spineColor: "#4A3D33",
    pages: 348,
    excerpt:
      "Built for late-night desk work: uncluttered free-body diagrams, sign conventions, and uncertainty propagation.",
    toc: [
      "Kinematics, Dynamics & Conservation Laws",
      "Gravitational & Electric Field Potential",
      "Electromagnetic Induction & Alternating Currents",
      "Paper 5 Planning & Error Analysis Workbook",
    ],
  },
  {
    id: "sps-mdcat-bio",
    title: "MDCAT Biology — High-Yield Atlas",
    subtitle: "PMDC Syllabus · Line-by-Line Textbook Synthesis",
    board: "Medical Entry Test",
    price: 1950,
    spineColor: "#5F6B56",
    pages: 290,
    excerpt:
      "Distills federal and provincial textbook paragraphs into comparative tables, pathways, and 1,200 timed stems.",
    toc: [
      "Cell Biology & Bioenergetics Pathways",
      "Human Physiology & Neural Coordination",
      "Genetics, Inheritance & Biotechnology",
      "Full-Length Simulated Mock Papers",
    ],
  },
  {
    id: "sps-math-4024",
    title: "Mathematics 4024 — Non-Calculator Companion",
    subtitle: "Paper 1 Mastery · Geometry, Vectors & Number",
    board: "Cambridge O-Level",
    price: 1550,
    spineColor: "#7C5D43",
    pages: 234,
    excerpt:
      "Clean, generous margin space for working out every algebraic manipulation without reaching for a calculator.",
    toc: [
      "Number Sense, Indices & Standard Form",
      "Circle Theorems & Geometric Constructions",
      "Vectors, Matrices & Transformations",
      "Timed 60-Minute Drill Sets",
    ],
  },
  {
    id: "sps-urdu-3248",
    title: "Urdu Second Language 3248 — Comprehension",
    subtitle: "Summary Craft, Idioms & Translation Drills",
    board: "Cambridge O-Level",
    price: 1450,
    spineColor: "#3F4B57",
    pages: 208,
    excerpt:
      "Practical vocabulary registers and model translations written in clear, contemporary Nastaliq prose.",
    toc: [
      "Structured Passage Comprehension",
      "Note-Making & 100-Word Summary Templates",
      "Idiomatic Expressions in Context",
      "English-to-Urdu Prose Passages",
    ],
  },
  {
    id: "sps-ecat-chem",
    title: "ECAT & NET Chemistry — Physical & Organic",
    subtitle: "Stoichiometry, Mechanisms & Rapid Recall Cards",
    board: "Engineering Entry",
    price: 1750,
    spineColor: "#8A6B4A",
    pages: 264,
    excerpt:
      "Reaction mechanisms laid out cleanly with reagent conditions and shortcut stoichiometry checks.",
    toc: [
      "Thermochemistry & Chemical Equilibrium",
      "s, p & d-Block Periodic Trends",
      "Hydrocarbons, Carbonyls & Synthesis Maps",
      "NUST & UET Past Question Banks",
    ],
  },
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

function mapProductToBook(product: ApiProduct, idx: number): BookshopItem {
  return {
    id: product.id,
    slug: product.slug,
    title: product.name,
    subtitle: product.category?.name
      ? `${product.category.name} · 90 gsm Print Edition`
      : "Annotated Study Edition",
    board: product.category?.name || "Smart Prep Edition",
    price: Number(product.price) || 1500,
    spineColor: SPINE_PALETTE[idx % SPINE_PALETTE.length],
    image: product.images?.[0],
    pages: 240 + (idx % 5) * 24,
    excerpt:
      product.description?.slice(0, 175) ||
      "Carefully typeset study guide with examiner-checked answers, clear margins, and durable thread-sewn binding.",
    toc: [
      "Core Syllabus Foundations",
      "Annotated Worked Examples",
      "Examiner Commentary & Common Traps",
      "Timed Past-Paper Practice Sets",
    ],
  };
}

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

export default function BookshopHome() {
  const router = useRouter();
  const [products, setProducts] = useState<ApiProduct[]>([]);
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
  const [, setCategories] = useState<ApiCategory[]>([]);
  const [reader, setReader] = useState<{ book: BookshopItem; origin: BookOrigin | null } | null>(null);
  const openReader = (book: BookshopItem, origin?: BookOrigin) => setReader({ book, origin: origin ?? null });
  const [email, setEmail] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    let active = true;
    Promise.all([
      fetch("/api/products?limit=12")
        .then((r) => (r.ok ? r.json() : null))
        .catch(() => null),
      fetch("/api/categories")
        .then((r) => (r.ok ? r.json() : null))
        .catch(() => null),
    ]).then(([prodData, catData]) => {
      if (!active) return;
      if (prodData?.products && Array.isArray(prodData.products)) {
        setProducts(prodData.products);
      } else if (Array.isArray(prodData)) {
        setProducts(prodData);
      }
      if (catData?.categories && Array.isArray(catData.categories)) {
        setCategories(catData.categories);
      } else if (Array.isArray(catData)) {
        setCategories(catData);
      }
    });

    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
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
  }, []);

  const shelfProducts = useMemo(() => {
    const list = products.length > 0 ? products.slice(0, 8).map(mapProductToBook) : CURATED_FALLBACK_BOOKS.slice(0, 8);
    // a book with no cover of its own borrows a shelf cover, so the reader never opens a blank book
    return list.map((b) => (b.image ? b : { ...b, image: coverFor(b.id) }));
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
        books={heroBooks}
        onOpenBook={(book, origin) =>
          book.slug
            ? openProduct({ slug: book.slug, title: book.title, cover: book.image, model: book.model, origin })
            : openReader(book, origin)
        }
      />

      {/* Oak shelf ledge */}
      <div className="oak-ledge" aria-hidden="true" />

      {/* 2. Shelf by shelf: Past Papers, Notes, SLOs (3D books) */}
      <BookShelves onOpenProduct={openProduct} />

      {/* 2b. Customer review pick */}
      <CustomerPick onOpenProduct={openProduct} />

      {/* 3. Selected Editions Grid */}
      <section
        className="paper-section"
        style={{ background: "var(--paper-bg)" }}
        aria-labelledby="editions-heading"
      >
        <div className="max-w-[1360px] mx-auto">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <div>
              <p className="eyebrow">Current Printings</p>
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
            <Link href="/products?isFeatured=true" className="uline self-start sm:self-auto">
              Browse featured →
            </Link>
          </div>

          <BookCardGrid books={shelfProducts} onPreview={openReader} />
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
