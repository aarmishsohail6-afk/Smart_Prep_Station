import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { successResponse, errorResponse, paginatedResponse } from "@/lib/api-response";
import { requireAdmin } from "@/lib/auth-helpers";
import { AffiliateStatus } from "@prisma/client";

export async function GET(req: NextRequest) {
  const { error } = await requireAdmin();
  if (error) return error;

  const { searchParams } = new URL(req.url);
  const page = parseInt(searchParams.get("page") || "1");
  const limit = parseInt(searchParams.get("limit") || "20");
  const search = searchParams.get("search") || "";

  const where = search
    ? {
        OR: [
          { fullName: { contains: search, mode: "insensitive" as const } },
          { affiliateCode: { contains: search, mode: "insensitive" as const } },
        ],
      }
    : {};

  const [affiliates, total] = await Promise.all([
    prisma.affiliate.findMany({
      where,
      skip: (page - 1) * limit,
      take: limit,
      orderBy: { createdAt: "desc" },
      select: {
        id: true,
        affiliateCode: true,
        status: true,
        fullName: true,
        email: true,
        totalEarned: true,
        withdrawableBalance: true,
        createdAt: true,
        _count: { select: { clicks: true, commissions: true } },
      },
    }),
    prisma.affiliate.count({ where }),
  ]);

  return paginatedResponse(affiliates, total, page, limit);
}

export async function PATCH(req: NextRequest) {
  const { error } = await requireAdmin();
  if (error) return error;

  try {
    const { id, status } = await req.json();

    if (!id || !status || !["ACTIVE", "SUSPENDED"].includes(status)) {
      return errorResponse("Invalid input", 400);
    }

    const updated = await prisma.affiliate.update({
      where: { id },
      data: { status: status as AffiliateStatus },
    });

    return successResponse(updated);
  } catch (err: any) {
    return errorResponse(err.message, 500);
  }
}

