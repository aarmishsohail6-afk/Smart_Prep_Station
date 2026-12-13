import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { successResponse, errorResponse } from "@/lib/api-response";
import { requireAdmin } from "@/lib/auth-helpers";
import { logAdminAction } from "@/lib/activity-log";
import { z } from "zod";

const updateSchema = z.object({
  code: z.string().min(3).optional(),
  type: z.enum(["PERCENTAGE", "FIXED", "FREE_SHIPPING"]).optional(),
  value: z.number().min(0).optional(),
  minOrderAmount: z.number().min(0).optional().nullable(),
  maxDiscount: z.number().min(0).optional().nullable(),
  usageLimit: z.number().min(1).max(2147483647, "Usage limit is too large. Leave blank for unlimited.").optional().nullable(),
  isActive: z.boolean().optional(),
  startsAt: z.string().optional().nullable(),
  expiresAt: z.string().optional().nullable(),
});

export async function GET(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  const { error } = await requireAdmin();
  if (error) return error;

  const coupon = await prisma.coupon.findUnique({ where: { id: params.id } });
  if (!coupon) return errorResponse("Coupon not found", 404);

  return successResponse(coupon);
}

export async function PUT(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  const { error, session } = await requireAdmin();
  if (error) return error;

  try {
    const body = await req.json();
    const result = updateSchema.safeParse(body);

    if (!result.success) {
      return errorResponse(result.error.issues[0].message, 400); // ← fixed isssues typo
    }

    const data = result.data;
    const before = await prisma.coupon.findUnique({ where: { id: params.id } });

    const coupon = await prisma.coupon.update({
      where: { id: params.id },
      data: {
        ...(data.code && { code: data.code.toUpperCase() }),
        ...(data.type && { type: data.type }),
        ...(data.value !== undefined && { value: data.value }),
        ...(data.minOrderAmount !== undefined && { minOrderAmount: data.minOrderAmount }),
        ...(data.maxDiscount !== undefined && { maxDiscount: data.maxDiscount }),
        ...(data.usageLimit !== undefined && { usageLimit: data.usageLimit }),
        ...(data.isActive !== undefined && { isActive: data.isActive }),
        ...(data.startsAt !== undefined && {
          startsAt: data.startsAt ? new Date(data.startsAt) : null,
        }),
        ...(data.expiresAt !== undefined && {
          expiresAt: data.expiresAt ? new Date(data.expiresAt) : null,
        }),
      },
    });

    await logAdminAction({
      adminId: session!.user.id,
      action: "UPDATE",
      entity: "Coupon",
      entityId: params.id,
      before: { code: before?.code, isActive: before?.isActive },
      after: { code: coupon.code, isActive: coupon.isActive },
    });

    return successResponse(coupon);
  } catch (error: any) {
    return errorResponse(error.message, 500);
  }
}

export async function DELETE(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  const { error, session } = await requireAdmin();
  if (error) return error;

  try {
    const coupon = await prisma.coupon.findUnique({ where: { id: params.id } });
    if (!coupon) return errorResponse("Coupon not found", 404);

    // Delete related usage records first
    await prisma.couponUsage.deleteMany({ where: { couponId: params.id } });

    await prisma.coupon.delete({ where: { id: params.id } });

    await logAdminAction({
      adminId: session!.user.id,
      action: "DELETE",
      entity: "Coupon",
      entityId: params.id,
      before: { code: coupon.code },
    });

    return successResponse({ message: "Coupon deleted" });
  } catch (error: any) {
    return errorResponse(error.message, 500);
  }
}
