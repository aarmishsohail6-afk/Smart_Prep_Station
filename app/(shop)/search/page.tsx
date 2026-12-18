import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import ProductNotFound from "@/components/status/ProductNotFound";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "No Product Found", robots: { index: false } };

const fields = (term: string) => [
  { name: { contains: term, mode: "insensitive" as const } },
  { shortDescription: { contains: term, mode: "insensitive" as const } },
  { brandName: { contains: term, mode: "insensitive" as const } },
  { tags: { has: term.toLowerCase() } },
];

/** The best matching product: by name first, then anywhere, then every word in any order. */
async function findSlug(q: string) {
  const name = { contains: q, mode: "insensitive" as const };
  const tries = [
    { name: { equals: q, mode: "insensitive" as const } },
    { name: { startsWith: q, mode: "insensitive" as const } },
    { name },
    { OR: fields(q) },
    { AND: q.split(/\s+/).map((word) => ({ OR: fields(word) })) },
  ];
  for (const match of tries) {
    const hit = await prisma.product.findFirst({
      where: { isActive: true, ...match },
      orderBy: { createdAt: "desc" },
      select: { slug: true },
    });
    if (hit) return hit.slug;
  }
  return null;
}

export default async function SearchPage({ searchParams }: { searchParams: { q?: string | string[] } }) {
  const q = String(searchParams.q ?? "").trim().slice(0, 100);
  if (!q) redirect("/products");

  const slug = q.length >= 2 ? await findSlug(q) : null;
  if (slug) redirect(`/products?open=${encodeURIComponent(slug)}`);

  return <ProductNotFound query={q} />;
}
