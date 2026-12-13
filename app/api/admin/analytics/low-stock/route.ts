import { successResponse, errorResponse } from "@/lib/api-response";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth-helpers";

export async function GET() {
  const { error } = await requireAdmin();
  if (error) return error;

  try {
    const variants = await prisma.productVariant.findMany({
      where: { stock: { lte: 5 }, isActive: true },
      take: 10,
      orderBy: { stock: "asc" },
      include: {
        product: { select: { id: true, name: true, slug: true } },
      },
    });

    return successResponse(variants);
  } catch (error: any) {
    return errorResponse(error.message, 500);
  }
}
