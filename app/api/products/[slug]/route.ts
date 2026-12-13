import { NextRequest } from "next/server";
import { successResponse, errorResponse } from "@/lib/api-response";
import { getCachedProductBySlug } from "@/lib/db-cache";
import { prisma } from "@/lib/prisma";

export async function GET(
  req: NextRequest,
  { params }: { params: { slug: string } }
) {
  try {
    const product = await getCachedProductBySlug(params.slug);
    if (!product) return errorResponse("Product not found", 404);

    const agg = await prisma.review.aggregate({
      where: { productId: product.id, isApproved: true },
      _avg: { rating: true },
      _count: { _all: true },
    });

    return successResponse({ ...product, avgRating: agg._avg.rating, reviewCount: agg._count._all }, 200, {
      "Cache-Control": "public, max-age=60, s-maxage=600, stale-while-revalidate=1800",
    });
  } catch (error: any) {
    return errorResponse(error.message, 500);
  }
}
