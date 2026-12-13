import { successResponse, errorResponse } from "@/lib/api-response";
import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    const popular = await prisma.searchLog.groupBy({
      by: ["query"],
      _count: { query: true },
      where: {
        createdAt: { gte: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000) },
      },
      orderBy: { _count: { query: "desc" } },
      take: 8,
    });

    const result = popular.map((p) => ({
      query: p.query,
      count: p._count.query,
    }));

    return successResponse(result);
  } catch (error: any) {
    return errorResponse(error.message, 500);
  }
}
