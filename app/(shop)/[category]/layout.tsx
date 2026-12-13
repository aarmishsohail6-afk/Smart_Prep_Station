import type { Metadata } from "next";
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
    return { title: "Category Not Found | SPS" };
  }

  return buildCategoryMetadata({
    name: category.name,
    description: category.description,
    slug: category.slug,
    imageUrl: category.image || undefined,
  });
}

// ✅ Required: layout must export a default component
export default function CategoryLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}