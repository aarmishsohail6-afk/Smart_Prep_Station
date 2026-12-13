import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { successResponse, errorResponse } from "@/lib/api-response";
import { requireAdmin } from "@/lib/auth-helpers";

export async function GET(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  const { error } = await requireAdmin();
  if (error) return error;

  const order = await prisma.order.findUnique({
    where: { id: params.id },
    include: {
      items: true,
      address: true,
      statusHistory: { orderBy: { createdAt: "asc" } },
      user: { select: { name: true, email: true } },
    },
  });

  if (!order) return errorResponse("Order not found", 404);

  // Deserialize variantName out of variantSnapshot so the admin UI
  // receives it as a top-level field — matching the OrderDetail interface.
  const serialized = {
    ...order,
    items: order.items.map((item) => {
      const snapshot = item.variantSnapshot as Record<string, any> | null;
      return {
        ...item,
        variantName: snapshot?.variantName ?? null,
      };
    }),
  };

  return successResponse(serialized);
}

export async function PUT(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  const { error } = await requireAdmin();
  if (error) return error;

  const { adminNotes } = await req.json();

  const order = await prisma.order.update({
    where: { id: params.id },
    data: { adminNotes },
  });

  return successResponse(order);
}
