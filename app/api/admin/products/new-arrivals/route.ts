import { successResponse, errorResponse } from "@/lib/api-response";
import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    const products = await prisma.product.findMany({
      where: { isActive: true },
      take: 8,
      orderBy: { createdAt: "desc" },
      select: {
        id: true,
        name: true,
        slug: true,
        shortDescription: true,
        regularPrice: true,
        salePrice: true,
        media: {
          where: { isMain: true },
          take: 1,
          select: { url: true, alt: true },
        },
        variants: { select: { stock: true } },
        _count: { select: { reviews: true } },
      },
    });

    return successResponse(products);
  } catch (error: any) {
    return errorResponse(error.message, 500);
  }
}
