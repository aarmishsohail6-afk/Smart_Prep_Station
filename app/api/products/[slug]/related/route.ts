import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { successResponse, errorResponse } from "@/lib/api-response";
import { getCachedRelatedProducts } from "@/lib/db-cache";

export async function GET(
  req: NextRequest,
  { params }: { params: { slug: string } }
) {
  try {
    const product = await prisma.product.findUnique({
      where: { slug: params.slug },
      select: { id: true, categoryId: true },
    });

    if (!product) return errorResponse("Product not found", 404);
    if (!product.categoryId) return successResponse([]);

    const related = await getCachedRelatedProducts(
      product.categoryId,
      product.id
    );

    return successResponse(related, 200, {
      "Cache-Control": "public, max-age=120, s-maxage=600, stale-while-revalidate=1800",
    });
  } catch (error: any) {
    return errorResponse(error.message, 500);
  }
}
