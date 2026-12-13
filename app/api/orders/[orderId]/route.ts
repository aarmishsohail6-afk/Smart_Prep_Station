import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { successResponse, errorResponse } from "@/lib/api-response";
import { auth } from "@/lib/auth";
import { serverCache } from "@/lib/cache";

export async function GET(
  req: NextRequest,
  { params }: { params: { orderId: string } }
) {
  try {
    const session = await auth();

    const cacheKey = `db:order:${params.orderId}`;

    const serialized = await serverCache.getOrSet(
      cacheKey,
      async () => {
        const order = await prisma.order.findUnique({
          where: { id: params.orderId },
          include: {
            items: true,
            address: true,
            statusHistory: { orderBy: { createdAt: "asc" } },
          },
        });

        if (!order) return null;

        // Map variantName out of variantSnapshot so the confirmation page
        // receives it as a first-class field matching its OrderItem interface.
        return {
          ...order,
          items: order.items.map((item) => {
            const snapshot = item.variantSnapshot as Record<string, any> | null;
            return {
              ...item,
              variantName: snapshot?.variantName ?? null,
            };
          }),
        };
      },
      { ttlSeconds: 600, tags: [`order:${params.orderId}`] }
    );

    if (!serialized) return errorResponse("Order not found", 404);

    if (serialized.userId && session?.user?.id && session.user.id !== serialized.userId) {
      return errorResponse("Unauthorized", 403);
    }

    return successResponse(serialized, 200, {
      "Cache-Control": "private, max-age=60, s-maxage=300",
    });
  } catch (error: any) {
    return errorResponse(error.message, 500);
  }
}
