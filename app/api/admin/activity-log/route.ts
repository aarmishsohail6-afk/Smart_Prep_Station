import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { paginatedResponse, errorResponse } from "@/lib/api-response";
import { requireAdmin } from "@/lib/auth-helpers";

export async function GET(req: NextRequest) {
  const { error } = await requireAdmin();
  if (error) return error;

  const { searchParams } = new URL(req.url);
  const page = parseInt(searchParams.get("page") || "1");
  const limit = parseInt(searchParams.get("limit") || "30");
  const entity = searchParams.get("entity");
  const action = searchParams.get("action");

  const where: any = {};
  if (entity) where.entity = entity;
  if (action) where.action = action;

  const [logs, total] = await Promise.all([
    prisma.adminActivityLog.findMany({
      where,
      skip: (page - 1) * limit,
      take: limit,
      include: { admin: { select: { name: true, email: true } } },
      orderBy: { createdAt: "desc" },
    }),
    prisma.adminActivityLog.count({ where }),
  ]);

  return paginatedResponse(logs, total, page, limit);
}
