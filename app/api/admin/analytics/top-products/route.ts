import { NextRequest } from "next/server";
import { successResponse, errorResponse } from "@/lib/api-response";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth-helpers";

export async function GET(req: NextRequest) {
  const { error } = await requireAdmin();
  if (error) return error;

  try {
    const { searchParams } = new URL(req.url);
    const sortBy = searchParams.get("sortBy") || "revenue"; // revenue | units
    const limit = parseInt(searchParams.get("limit") || "5");

    const orderItems = await prisma.orderItem.findMany({
      where: { order: { status: { not: "CANCELLED" } } },
      select: { productId: true, productName: true, quantity: true, totalPrice: true },
    });

    const grouped: Record<string, { productId: string; name: string; unitsSold: number; revenue: number }> = {};

    for (const item of orderItems) {
      if (!grouped[item.productId]) {
        grouped[item.productId] = {
          productId: item.productId,
          name: item.productName,
          unitsSold: 0,
          revenue: 0,
        };
      }
      grouped[item.productId].unitsSold += item.quantity;
      grouped[item.productId].revenue += item.totalPrice;
    }

    let products = Object.values(grouped);

    products.sort((a, b) =>
      sortBy === "units" ? b.unitsSold - a.unitsSold : b.revenue - a.revenue
    );

    products = products.slice(0, limit);

    // Get product images and slugs
    const productIds = products.map((p) => p.productId);
    const dbProducts = await prisma.product.findMany({
      where: { id: { in: productIds } },
      select: {
        id: true,
        slug: true,
        media: { where: { isMain: true }, take: 1, select: { url: true } },
      },
    });

    const enriched = products.map((p) => {
      const dbProduct = dbProducts.find((dp) => dp.id === p.productId);
      return {
        ...p,
        slug: dbProduct?.slug || "",
        image: dbProduct?.media[0]?.url || "",
      };
    });

    return successResponse(enriched);
  } catch (error: any) {
    return errorResponse(error.message, 500);
  }
}
