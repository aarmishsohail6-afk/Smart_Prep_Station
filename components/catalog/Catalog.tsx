"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { ChevronDown, Check } from "lucide-react";
import CatalogGrid, { type GridHandle } from "./CatalogGrid";
import type { CardProduct } from "./CatalogCard";
import ProductBook from "./ProductBook";
import { coverOf, modelOf } from "./modelViewer";
import { preloadProduct } from "@/lib/preloadProduct";
import type { BookOrigin } from "@/components/shop/bookScene";
import "./catalog.css";

interface Pagination { total: number; page: number; totalPages: number }

const SORTS = [
  { value: "newest", label: "Newest first" },
  { value: "price-asc", label: "Price: low to high" },
  { value: "price-desc", label: "Price: high to low" },
  { value: "name-asc", label: "Name A–Z" },
];

interface CatalogProps {
  /** Pin the catalogue to one category (used by /[category]). Defaults to the ?category= query on /products. */
  category?: string;
  /** Where filter, sort and page changes navigate to. Defaults to /products. */
  basePath?: string;
  /** Display name of the pinned category, shown in the page heading. */
  title?: string;
}

export default function Catalog({ category: pinnedCategory, basePath = "/products", title }: CatalogProps = {}) {
  const sp = useSearchParams();
  const router = useRouter();
  const [products, setProducts] = useState<CardProduct[]>([]);
  const [pg, setPg] = useState<Pagination | null>(null);
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState<{ slug: string; title: string; cover?: string; model?: string; origin?: BookOrigin | null } | null>(null);
  const [sortOpen, setSortOpen] = useState(false);
  const sortRef = useRef<HTMLDivElement>(null);
  const [q, setQ] = useState(sp.get("search") || "");
  const grid = useRef<GridHandle | null>(null);

  const featured = sp.get("isFeatured") === "true";
  const bundle = sp.get("isBundleDeal") === "true";
  const category = pinnedCategory ?? (sp.get("category") || "");
  const sort = sp.get("sort") || "newest";
  const page = sp.get("page") || "1";
  const search = sp.get("search") || "";
  const inStock = sp.get("inStock") || "";

  const head = pinnedCategory && title
    ? { eyebrow: "Category", lead: "The", it: title, tail: "shelf", lede: "Everything filed under this category. Open a book to see what’s inside." }
    : featured
    ? { eyebrow: "Hand-picked", lead: "Our", it: "featured", tail: "picks", lede: "The titles our team reaches for first. Open one to read the details." }
    : bundle
    ? { eyebrow: "Syllabi & bundles", lead: "Bundle", it: "deals", tail: "", lede: "Whole-syllabus sets at a better price. Open a book to see what’s inside." }
    : { eyebrow: "The catalogue", lead: "Everything on the", it: "shelves", tail: "", lede: "Past papers, notes and SLO guides for AKU-EB, Grade IX–XII." };

  const setParam = useCallback((patch: Record<string, string>) => {
    const n = new URLSearchParams(sp.toString());
    Object.entries(patch).forEach(([k, v]) => (v ? n.set(k, v) : n.delete(k)));
    if (!("page" in patch)) n.delete("page");
    router.replace(`${basePath}${n.toString() ? "?" + n : ""}`, { scroll: false });
  }, [sp, router, basePath, pinnedCategory]);

  useEffect(() => {
    setLoading(true);
    const n = new URLSearchParams({ page, limit: "12", sort });
    if (category) n.set("category", category);
    if (search) n.set("search", search);
    if (inStock) n.set("inStock", inStock);
    if (featured) n.set("isFeatured", "true");
    if (bundle) n.set("isBundleDeal", "true");
    let live = true;
    fetch(`/api/products?${n}`)
      .then((r) => r.json())
      .then((d) => { if (live && d.success) { setProducts(d.data); setPg(d.pagination); } })
      .finally(() => live && setLoading(false));
    return () => { live = false; };
  }, [page, sort, category, search, inStock, featured, bundle]);

  useEffect(() => {
    if (!sortOpen) return;
    const down = (e: MouseEvent) => { if (!sortRef.current?.contains(e.target as Node)) setSortOpen(false); };
    const key = (e: KeyboardEvent) => e.key === "Escape" && setSortOpen(false);
    document.addEventListener("mousedown", down);
    document.addEventListener("keydown", key);
    return () => { document.removeEventListener("mousedown", down); document.removeEventListener("keydown", key); };
  }, [sortOpen]);

  useEffect(() => setQ(search), [search]);

  useEffect(() => {
    const t = setTimeout(() => q !== search && setParam({ search: q }), 380);
    return () => clearTimeout(t);
  }, [q]); // eslint-disable-line react-hooks/exhaustive-deps

  // ?open=<slug> (from search) opens that product's book, also when already on this page.
  // The parameter is then removed, so searching for the same product again reopens it.
  const openSlug = sp.get("open");
  const openReq = useRef(0);
  useEffect(() => {
    if (!openSlug) return;
    const id = ++openReq.current;
    // Drop ?open= right away (keeps ?ref= and the rest). This changes the URL, so the effect must not
    // be cancelled by its own cleanup: only a newer request replaces this one.
    setParam({ open: "", page: sp.get("page") || "" });
    // Load the product and its cover first, so the book never opens with an empty cover.
    preloadProduct(openSlug).then((pre) => {
      if (id !== openReq.current) return; // a newer open request replaced this one
      setOpen({ slug: openSlug, title: pre?.title ?? "", cover: pre?.cover, model: pre?.model });
    });
  }, [openSlug]); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <div className="cg-root">
    <div className="bk">
      <div className="cg-rise">
        <p className="cg-eyebrow">{head.eyebrow}</p>
        <h1 className="cg-h1">{head.lead} <i>{head.it}</i> {head.tail}</h1>
        <p className="cg-lede">{head.lede}</p>
      </div>

      <div className="cg-bar">
        <input className="cg-field cg-search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search titles" aria-label="Search titles" />
        <div className="cg-sortwrap" ref={sortRef}>
          <button type="button" className="cg-sort" aria-haspopup="listbox" aria-expanded={sortOpen} onClick={() => setSortOpen((o) => !o)}>
            <span>{SORTS.find((s) => s.value === sort)?.label}</span>
            <ChevronDown aria-hidden="true" />
          </button>
          <div className={"cg-menu" + (sortOpen ? " open" : "")} role="listbox" aria-label="Sort">
            {SORTS.map((s) => (
              <button key={s.value} type="button" role="option" aria-selected={s.value === sort} className={"cg-opt" + (s.value === sort ? " on" : "")}
                onClick={() => { setSortOpen(false); setParam({ sort: s.value }); }}>
                {s.label}
                {s.value === sort && <Check aria-hidden="true" />}
              </button>
            ))}
          </div>
        </div>
      </div>

      {loading ? (
        <div className="cg-grid">
          {Array.from({ length: 8 }).map((_, i) => (
            <div key={i} className="cg-card" aria-hidden="true">
              <div className="cg-art" style={{ cursor: "default" }} />
            </div>
          ))}
        </div>
      ) : products.length === 0 ? (
        <p className="cg-empty">Nothing on the shelves matches that yet.</p>
      ) : (
        <CatalogGrid
          products={products}
          handleRef={grid}
          onOpen={(pr) => {
            // the tile's 3D book is replaced by the opening book (ProductBook hides/un-hides it)
            setOpen({ slug: pr.slug, title: pr.name, cover: coverOf(pr), model: modelOf(pr), origin: grid.current?.originFor(pr.slug) ?? null });
          }}
        />
      )}

      {pg && pg.totalPages > 1 && (
        <div className="cg-pg">
          <button className="cg-pill ghost" disabled={pg.page <= 1} onClick={() => setParam({ page: String(pg.page - 1) })}>Previous</button>
          <span>Page {pg.page} of {pg.totalPages}</span>
          <button className="cg-pill ghost" disabled={pg.page >= pg.totalPages} onClick={() => setParam({ page: String(pg.page + 1) })}>Next</button>
        </div>
      )}

      {open && (
        <ProductBook
          key={open.slug}
          slug={open.slug}
          title={open.title}
          cover={open.cover}
          model={open.model}
          origin={open.origin}
          onClose={() => setOpen(null)}
        />
      )}
    </div>
    </div>
  );
}
