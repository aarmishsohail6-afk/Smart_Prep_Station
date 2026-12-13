import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { successResponse, errorResponse } from "@/lib/api-response";
import { requireAdmin } from "@/lib/auth-helpers";
import { logAdminAction } from "@/lib/activity-log";
import { invalidateCache, CACHE_TAGS } from "@/lib/db-cache";

export async function PUT(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  const { error, session } = await requireAdmin();
  if (error) return error;

  try {
    const { action } = await req.json();

    if (action === "approve") {
      const review = await prisma.review.update({
        where: { id: params.id },
        data: { isApproved: true, isRejected: false },
      });

      await logAdminAction({
        adminId: session!.user.id,
        action: "UPDATE",
        entity: "Review",
        entityId: params.id,
        after: { action: "approved", productId: review.productId },
      });

      invalidateCache([CACHE_TAGS.PRODUCTS, CACHE_TAGS.REVIEWS]);

      return successResponse(review);
    }

    if (action === "reject") {
      const review = await prisma.review.update({
        where: { id: params.id },
        data: { isApproved: false, isRejected: true },
      });

      await logAdminAction({
        adminId: session!.user.id,
        action: "UPDATE",
        entity: "Review",
        entityId: params.id,
        after: { action: "rejected", productId: review.productId },
      });

      invalidateCache([CACHE_TAGS.PRODUCTS, CACHE_TAGS.REVIEWS]);

      return successResponse(review);
    }

    return errorResponse("Invalid action. Use approve or reject.", 400);
  } catch (error: any) {
    return errorResponse(error.message, 500);
  }
}
