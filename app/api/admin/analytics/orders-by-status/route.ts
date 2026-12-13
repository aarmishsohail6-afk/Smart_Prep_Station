import { successResponse, errorResponse } from "@/lib/api-response";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth-helpers";

export async function GET() {
  const { error } = await requireAdmin();
  if (error) return error;

  try {
    const grouped = await prisma.order.groupBy({
      by: ["status"],
      _count: { status: true },
    });

    const result = grouped.map((g) => ({
      status: g.status,
      count: g._count.status,
    }));

    return successResponse(result);
  } catch (error: any) {
    return errorResponse(error.message, 500);
  }
}
