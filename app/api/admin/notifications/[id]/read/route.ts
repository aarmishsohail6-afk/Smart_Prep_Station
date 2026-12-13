import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { successResponse, errorResponse } from "@/lib/api-response";
import { requireAdmin } from "@/lib/auth-helpers";

export async function PUT(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  const { session, error } = await requireAdmin();
  if (error) return error;

  try {
    if (params.id === "all") {
      await prisma.notification.updateMany({
        where: { userId: session!.user.id, isRead: false },
        data: { isRead: true },
      });
      return successResponse({ message: "All notifications marked as read" });
    }

    const notification = await prisma.notification.update({
      where: { id: params.id },
      data: { isRead: true },
    });

    return successResponse(notification);
  } catch (error: any) {
    return errorResponse(error.message, 500);
  }
}
