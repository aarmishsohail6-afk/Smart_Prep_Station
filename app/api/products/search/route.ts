import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { successResponse, errorResponse } from "@/lib/api-response";
import { serverCache } from "@/lib/cache";
import { CACHE_TAGS, formatProductWithVariants } from "@/lib/db-cache";

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const q = searchParams.get("q")?.trim();

    if (!q || q.length < 2) {
      return successResponse([]);
    }

    const cacheKey = `products:search:${q.toLowerCase()}`;

    const products = await serverCache.getOrSet(
      cacheKey,
      async () => {
        const prods = await prisma.product.findMany({
          where: {
            isActive: true,
            OR: [
              { name: { contains: q, mode: "insensitive" } },
              { shortDescription: { contains: q, mode: "insensitive" } },
              { tags: { has: q.toLowerCase() } },
              { brandName: { contains: q, mode: "insensitive" } },
            ],
          },
          take: 8,
          select: {
            id: true,
            name: true,
            slug: true,
            regularPrice: true,
            salePrice: true,
            media: {
              where: { isMain: true },
              take: 1,
              select: { url: true, alt: true },
            },
            variants: { select: { stock: true } },
            variantGroups: { select: { id: true } },
            _count: { select: { variantGroups: true } },
          },
        });
        return prods.map(formatProductWithVariants);
      },
      { ttlSeconds: 60, tags: [CACHE_TAGS.PRODUCTS] }
    );

    return successResponse(products, 200, {
      "Cache-Control": "public, max-age=30, s-maxage=60, stale-while-revalidate=120",
    });
  } catch (error: any) {
    return errorResponse(error.message, 500);
  }
}
