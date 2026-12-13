import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { successResponse, errorResponse } from "@/lib/api-response";
import { serverCache } from "@/lib/cache";
import { CACHE_TAGS } from "@/lib/db-cache";

export async function GET(
  req: NextRequest,
  { params }: { params: { slug: string } }
) {
  try {
    const cacheKey = `product:also-bought:${params.slug}`;

    const ordered = await serverCache.getOrSet(
      cacheKey,
      async () => {
        const product = await prisma.product.findUnique({
          where: { slug: params.slug },
          select: { id: true },
        });

        if (!product) return null;

        // Find orders that contain this product
        const ordersWithProduct = await prisma.orderItem.findMany({
          where: { productId: product.id },
          select: { orderId: true },
          take: 100,
        });

        const orderIds = ordersWithProduct.map((o) => o.orderId);

        if (orderIds.length === 0) return [];

        // Find other products in those orders
        const coItems = await prisma.orderItem.findMany({
          where: {
            orderId: { in: orderIds },
            productId: { not: product.id },
            product: { isActive: true },
          },
          select: { productId: true, productName: true },
        });

        // Count co-purchase frequency
        const frequency: Record<string, number> = {};
        for (const item of coItems) {
          if (item.productId) {
            frequency[item.productId] = (frequency[item.productId] || 0) + 1;
          }
        }

        const topIds = Object.entries(frequency)
          .sort((a, b) => b[1] - a[1])
          .slice(0, 6)
          .map(([id]) => id);

        if (topIds.length === 0) return [];

        const products = await prisma.product.findMany({
          where: { id: { in: topIds }, isActive: true },
          select: {
            id: true,
            name: true,
            slug: true,
            regularPrice: true,
            salePrice: true,
            soldCount: true,
            media: {
              where: { isMain: true },
              take: 1,
              select: { url: true, alt: true },
            },
            variants: { select: { stock: true } },
            variantGroups: { select: { id: true } },
            _count: { select: { reviews: true, variantGroups: true } },
          },
        });

        // Preserve frequency order
        return topIds
          .map((id) => products.find((p) => p.id === id))
          .filter(Boolean);
      },
      { ttlSeconds: 900, tags: [CACHE_TAGS.PRODUCTS] }
    );

    if (ordered === null) return errorResponse("Product not found", 404);

    return successResponse(ordered, 200, {
      "Cache-Control": "public, max-age=120, s-maxage=600, stale-while-revalidate=1800",
    });
  } catch (error: any) {
    return errorResponse(error.message, 500);
  }
}
