import Link from "next/link";
import { prisma } from "@/lib/prisma";
import Shelf from "./Shelf";
import DidYouMean from "./DidYouMean";
import "./status.css";

/** Up to four products to offer instead: featured first, then newest. */
async function suggestions() {
  try {
    return await prisma.product.findMany({
      where: { isActive: true },
      orderBy: [{ isFeatured: "desc" }, { createdAt: "desc" }],
      take: 4,
      select: {
        id: true,
        name: true,
        slug: true,
        regularPrice: true,
        salePrice: true,
        media: { where: { isMain: true, type: "IMAGE" }, take: 1, select: { url: true } },
      },
    });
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

        {products.length > 0 && (
          <section className="st-like">
            <h2>You may like</h2>
            <div className="st-grid">
              {products.map((p: (typeof products)[number]) => (
                <Link key={p.id} href={`/products?open=${encodeURIComponent(p.slug)}`} className="st-card">
                  <div className="st-art">
                    {p.media[0] ? <img src={p.media[0].url} alt="" /> : <span>{p.name.charAt(0)}</span>}
                  </div>
                  <h3>{p.name}</h3>
                  <p>Rs {Number(p.salePrice || p.regularPrice).toLocaleString()}</p>
                </Link>
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
