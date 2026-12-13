import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { successResponse, errorResponse } from "@/lib/api-response";
import { requireAdmin } from "@/lib/auth-helpers";

export async function GET() {
  const { session, error } = await requireAdmin();
  if (error) return error;

  try {
    const notifications = await prisma.notification.findMany({
      where: { userId: session!.user.id, isRead: false },
      orderBy: { createdAt: "desc" },
      take: 10,
    });

    // Also get live counts for real-time alerts
    const [pendingOrders, pendingReviews, lowStockCount] = await Promise.all([
      prisma.order.count({ where: { status: "PENDING" } }),
      prisma.review.count({ where: { isApproved: false, isRejected: false } }),
      prisma.productVariant.count({ where: { stock: { lte: 5, gt: 0 } } }),
    ]);

    return successResponse({
      count: notifications.length,
      notifications,
      summary: {
        pendingOrders,
        pendingReviews,
        lowStock: lowStockCount,
      },
    });
  } catch (error: any) {
    return errorResponse(error.message, 500);
  }
}
