import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { buildCategoryMetadata } from "@/lib/seo";

export async function generateStaticParams() {
  const categories = await prisma.category.findMany({
    where: { isActive: true },
    select: { slug: true },
  });

  return categories.map((c) => ({ category: c.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: { category: string };
}): Promise<Metadata> {
  const category = await prisma.category.findUnique({
    where: { slug: params.category },
    select: {
      name: true,
      slug: true,
      description: true,
      image: true,
    },
  });

  if (!category) {
    return { title: "Page Not Found", robots: { index: false } };
  }

  return buildCategoryMetadata({
    name: category.name,
    description: category.description,
    slug: category.slug,
    imageUrl: category.image || undefined,
  });
}

// ✅ Required: layout must export a default component
export default async function CategoryLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: { category: string };
}) {
  // Unknown addresses such as /abc land on this route: show the 404 page, not an empty category.
  const category = await prisma.category.findUnique({
    where: { slug: params.category },
    select: { isActive: true },
  });
  if (!category?.isActive) notFound();

  return <>{children}</>;
}