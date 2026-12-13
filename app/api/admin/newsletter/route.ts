import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { paginatedResponse, errorResponse } from "@/lib/api-response";
import { requireAdmin } from "@/lib/auth-helpers";

export async function GET(req: NextRequest) {
  const { error } = await requireAdmin();
  if (error) return error;

  try {
    const { searchParams } = new URL(req.url);
    const page = parseInt(searchParams.get("page") || "1");
    const limit = parseInt(searchParams.get("limit") || "30");
    const status = searchParams.get("status") || "active";

    const where: any = {};
    if (status === "active") where.isActive = true;
    if (status === "inactive") where.isActive = false;

    const [subscribers, total] = await Promise.all([
      prisma.newsletterSubscriber.findMany({
        where,
        skip: (page - 1) * limit,
        take: limit,
        orderBy: { subscribedAt: "desc" },
      }),
      prisma.newsletterSubscriber.count({ where }),
    ]);

    return paginatedResponse(subscribers, total, page, limit);
  } catch (error: any) {
    return errorResponse(error.message, 500);
  }
}
