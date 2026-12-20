import Link from "next/link";
import { prisma } from "@/lib/prisma";
import Shelf from "./Shelf";
import DidYouMean from "./DidYouMean";
import YouMayLike from "./YouMayLike";
import type { CardProduct } from "@/components/catalog/CatalogCard";
import "./status.css";

/** "You may like" always shows these four, in this order. */
const SUGGESTED_SLUGS = ["model-papers-bundle", "slos-bundle", "expert-notes-bundle", "past-papers-bundle"];

const select = {
  id: true,
  name: true,
  slug: true,
  shortDescription: true,
  regularPrice: true,
  salePrice: true,
  isFeatured: true,
  isBundleDeal: true,
  media: {
    where: { OR: [{ isMain: true }, { type: "MODEL_3D" as const }] },
    orderBy: { sortOrder: "asc" as const },
    take: 3,
    select: { url: true, alt: true, type: true },
  },
  variants: { select: { stock: true, options: { select: { id: true } } } },
  variantGroups: { select: { id: true } },
};

function toCard(p: any): CardProduct {
  return {
    id: p.id,
    name: p.name,
    slug: p.slug,
    shortDescription: p.shortDescription,
    regularPrice: Number(p.regularPrice),
    salePrice: p.salePrice ? Number(p.salePrice) : null,
    isBundleDeal: p.isBundleDeal,
    isFeatured: p.isFeatured,
    media: p.media,
    variants: p.variants.map((v: any) => ({ stock: v.stock })),
    // same rule the Products page uses to decide whether a book needs a choice before it can be added
    hasVariants: Boolean(
      p.variantGroups.length > 0 ||
        p.variants.length > 1 ||
        p.variants.some((v: any) => v.options && v.options.length > 0)
    ),
  };
}

async function suggestions(): Promise<CardProduct[]> {
  try {
    const found = await prisma.product.findMany({ where: { isActive: true, slug: { in: SUGGESTED_SLUGS } }, select });
    const picked = SUGGESTED_SLUGS.map((s) => found.find((p: any) => p.slug === s)).filter(Boolean) as any[];

    // if one of the four is ever unavailable, fill the row so it is never short
    if (picked.length < 4) {
      const extra = await prisma.product.findMany({
        where: { isActive: true, slug: { notIn: picked.map((p) => p.slug) } },
        orderBy: [{ isFeatured: "desc" }, { createdAt: "desc" }],
        take: 4 - picked.length,
        select,
      });
      picked.push(...extra);
    }
    return picked.map(toCard);
  } catch {
    return []; // the page still works without suggestions
  }
}

export default async function ProductNotFound({ query = "" }: { query?: string }) {
  const products = await suggestions();

  return (
    <div className="st">
      <div className="st-wrap">
        <Shelf gap="?" />
        <h1>No product found</h1>
        <p className="st-lead">
          {query ? <>Nothing matches “{query}”. </> : <>We couldn’t find that product. </>}
          Try different keywords, such as a subject, a class or a shorter word.
        </p>
        {query && <DidYouMean query={query} />}
        <form action="/search" className="st-form" role="search">
          <input key={query} name="q" type="search" required placeholder="Search again" aria-label="Search products" />
          <button type="submit" className="st-btn">Search</button>
        </form>
        <Link href="/products" className="st-btn ghost">Browse all products</Link>

        {products.length > 0 && <YouMayLike products={products} />}
      </div>
    </div>
  );
}
