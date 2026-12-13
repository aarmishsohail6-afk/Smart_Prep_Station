import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { successResponse, errorResponse } from "@/lib/api-response";
import { requireAdmin } from "@/lib/auth-helpers";
import { logAdminAction } from "@/lib/activity-log";


export async function GET(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  const { error } = await requireAdmin();
  if (error) return error;

  try {
    const user = await prisma.user.findUnique({
      where: { id: params.id },
      select: {
        id: true,
        name: true,
        email: true,
        phone: true,
        isActive: true,
        emailVerified: true,
        createdAt: true,
        addresses: true,
        orders: {
          orderBy: { createdAt: "desc" },
          include: { items: { select: { id: true } } },
        },
      },
    });

    if (!user) return errorResponse("Customer not found", 404);

    const totalSpent = user.orders
      .filter((o) => o.status !== "CANCELLED")
      .reduce((sum, o) => sum + o.total, 0);

    return successResponse({ ...user, totalSpent });
  } catch (error: any) {
    return errorResponse(error.message, 500);
  }
}

export async function PUT(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  const { error } = await requireAdmin();
  if (error) return error;

  try {
    const { isActive } = await req.json();

    const user = await prisma.user.update({
      where: { id: params.id },
      data: { isActive },
    });

    await logAdminAction({
      adminId: (await requireAdmin()).session!.user.id,
      action: "UPDATE",
      entity: "User",
      entityId: params.id,
      after: { isActive },
    });
    return successResponse(user);
  } catch (error: any) {
    return errorResponse(error.message, 500);
  }
}
