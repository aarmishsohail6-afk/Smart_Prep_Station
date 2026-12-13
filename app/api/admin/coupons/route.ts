import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { paginatedResponse, successResponse, errorResponse } from "@/lib/api-response";
import { requireAdmin } from "@/lib/auth-helpers";
import { logAdminAction } from "@/lib/activity-log";
import { z } from "zod";

const couponSchema = z.object({
  code: z.string().min(3, "Code must be at least 3 characters"),
  type: z.enum(["PERCENTAGE", "FIXED", "FREE_SHIPPING"]),
  value: z.number().min(0),
  minOrderAmount: z.number().min(0).optional().nullable(),
  maxDiscount: z.number().min(0).optional().nullable(),
  usageLimit: z.number().min(1).max(2147483647, "Usage limit is too large. Leave blank for unlimited.").optional().nullable(),
  isActive: z.boolean().default(true),
  startsAt: z.string().optional().nullable(),
  expiresAt: z.string().optional().nullable(),
});

export async function GET(req: NextRequest) {
  const { error } = await requireAdmin();
  if (error) return error;

  const { searchParams } = new URL(req.url);
  const page = parseInt(searchParams.get("page") || "1");
  const limit = parseInt(searchParams.get("limit") || "20");

  const [coupons, total] = await Promise.all([
    prisma.coupon.findMany({
      skip: (page - 1) * limit,
      take: limit,
      orderBy: { createdAt: "desc" },
    }),
    prisma.coupon.count(),
  ]);

  return paginatedResponse(coupons, total, page, limit);
}

export async function POST(req: NextRequest) {
  const { error, session } = await requireAdmin();
  if (error) return error;

  try {
    const body = await req.json();
    const result = couponSchema.safeParse(body);

    if (!result.success) {
      return errorResponse(result.error.issues[0]?.message ?? "Invalid data.", 400);
    }

    const data = result.data;

    const existing = await prisma.coupon.findUnique({
      where: { code: data.code.toUpperCase() },
    });

    if (existing) {
      return errorResponse("A coupon with this code already exists", 409);
    }

    const coupon = await prisma.coupon.create({
      data: {
        code: data.code.toUpperCase(),
        type: data.type,
        value: data.value,
        minOrderAmount: data.minOrderAmount,
        maxDiscount: data.maxDiscount,
        usageLimit: data.usageLimit,
        isActive: data.isActive,
        startsAt: data.startsAt ? new Date(data.startsAt) : null,
        expiresAt: data.expiresAt ? new Date(data.expiresAt) : null,
      },
    });

    await logAdminAction({
      adminId: session!.user.id,
      action: "CREATE",
      entity: "Coupon",
      entityId: coupon.id,
      after: { code: coupon.code, type: coupon.type, value: coupon.value },
    });

    return successResponse(coupon, 201);
  } catch (error: any) {
    return errorResponse(error.message, 500);
  }
}
