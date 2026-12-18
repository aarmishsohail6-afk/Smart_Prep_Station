import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { buildProductMetadata } from "@/lib/seo";

export async function generateStaticParams() {
  const products = await prisma.product.findMany({
    where: { isActive: true },
    select: { slug: true },
    take: 100,
  });

  return products.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: { slug: string };
}): Promise<Metadata> {
  const product = await prisma.product.findUnique({
    where: { slug: params.slug },
    select: {
      name: true,
      slug: true,
      shortDescription: true,
      metaTitle: true,
      metaDescription: true,
      media: {
        select: { url: true, isMain: true, type: true },
        orderBy: [{ isMain: "desc" }, { sortOrder: "asc" }],
      },
      regularPrice: true,
    },
  });

  if (!product) {
    return { title: "No Product Found", robots: { index: false } };
  }

  // Find first image media (skip videos for og:image)
  const imageMedia = product.media.find(
    (m) =>
      (m.type === "IMAGE" || !m.type) &&
      !m.url.match(/\.(mp4|webm|ogg|mov|mkv|avi)$/i) &&
      !m.url.includes("/video/upload/")
  );
  const imageUrl = imageMedia?.url || product.media[0]?.url;

  return buildProductMetadata({
    name: product.metaTitle || product.name,
    shortDescription: product.metaDescription || product.shortDescription,
    slug: product.slug,
    imageUrl,
    price: product.regularPrice,
  });
}

export default async function ProductLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: { slug: string };
}) {
  const product = await prisma.product.findUnique({
    where: { slug: params.slug },
    select: { isActive: true },
  });
  if (!product?.isActive) notFound();

  return <>{children}</>;
}