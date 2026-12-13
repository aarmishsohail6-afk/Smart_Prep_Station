import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { paginatedResponse, errorResponse } from "@/lib/api-response";
import { requireAdmin } from "@/lib/auth-helpers";

export async function GET(req: NextRequest) {
  const { error } = await requireAdmin();
  if (error) return error;

  const { searchParams } = new URL(req.url);
  const page = parseInt(searchParams.get("page") || "1");
  const limit = parseInt(searchParams.get("limit") || "20");

  const [carts, total] = await Promise.all([
    prisma.abandonedCart.findMany({
      where: { recoveredAt: null },
      skip: (page - 1) * limit,
      take: limit,
      orderBy: { updatedAt: "desc" },
    }),
    prisma.abandonedCart.count({ where: { recoveredAt: null } }),
  ]);

  const enriched = carts.map((cart) => {
    let parsedItems: any[] = [];
    try {
      parsedItems = JSON.parse(cart.items);
    } catch {}

    return {
      id: cart.id,
      email: cart.email,
      totalValue: cart.totalValue,
      itemsCount: parsedItems.length,
      items: parsedItems,
      createdAt: cart.createdAt,
      updatedAt: cart.updatedAt,
      userId: cart.userId,
    };
  });

  return paginatedResponse(enriched, total, page, limit);
}
