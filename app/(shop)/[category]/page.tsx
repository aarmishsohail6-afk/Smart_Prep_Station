import { Suspense } from "react";
import { prisma } from "@/lib/prisma";
import Catalog from "@/components/catalog/Catalog";

// Same catalogue as /products (3D book tiles, opening-book product view, sort, search, paging),
// pinned to this category. No separate card or quick-view modal here.
export default async function CategoryPage({ params }: { params: { category: string } }) {
  const category = await prisma.category.findUnique({
    where: { slug: params.category },
    select: { name: true },
  });

  return (
    <Suspense fallback={null}>
      <Catalog category={params.category} basePath={`/${params.category}`} title={category?.name ?? params.category} />
    </Suspense>
  );
}
