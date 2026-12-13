import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { successResponse, errorResponse } from "@/lib/api-response";

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const orderNumber = searchParams.get("orderNumber");
    const email = searchParams.get("email");

    if (!orderNumber || !email) {
      return errorResponse("Order number and email are required", 400);
    }

    const order = await prisma.order.findUnique({
      where: { orderNumber: orderNumber.trim().toUpperCase() },
      include: {
        items: true,
        address: true,
        statusHistory: { orderBy: { createdAt: "asc" } },
        user: { select: { email: true } },
      },
    });

    if (!order) {
      return errorResponse("No order found with that order number", 404);
    }

    const orderEmail = order.user?.email || order.guestEmail;

    if (!orderEmail || orderEmail.toLowerCase() !== email.trim().toLowerCase()) {
      return errorResponse(
        "Order number and email do not match our records",
        404
      );
    }

    // Strip sensitive info before returning
    const { user, ...safeOrder } = order;

    return successResponse(safeOrder);
  } catch (error: any) {
    return errorResponse(error.message, 500);
  }
}
