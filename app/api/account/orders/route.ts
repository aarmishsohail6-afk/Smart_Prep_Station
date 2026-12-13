import { successResponse, errorResponse } from "@/lib/api-response";
import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/auth-helpers";

export async function GET() {
  const { session, error } = await requireAuth();
  if (error) return error;

  const orders = await prisma.order.findMany({
    where: { userId: session!.user.id },
    include: { items: { select: { id: true } } },
    orderBy: { createdAt: "desc" },
  });

  return successResponse(orders);
}
