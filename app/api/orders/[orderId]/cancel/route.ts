import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { successResponse, errorResponse } from "@/lib/api-response";
import { requireAuth } from "@/lib/auth-helpers";

export async function POST(
  req: NextRequest,
  { params }: { params: { orderId: string } }
) {
  const { session, error } = await requireAuth();
  if (error) return error;
  
  let reason = "No reason provided";
  try {
    const body = await req.json();
    if (body.reason) reason = body.reason;
  } catch(e) {}

  const order = await prisma.order.findUnique({
    where: { id: params.orderId },
    include: { items: true, user: true },
  });

  if (!order) return errorResponse("Order not found", 404);

  if (order.userId !== session!.user.id) {
    return errorResponse("Unauthorized", 403);
  }

  if (order.status !== "PENDING") {
    return errorResponse("Only pending orders can be cancelled", 400);
  }
  
  // Enforce 2-hour window policy
  const orderAge = Date.now() - new Date(order.createdAt).getTime();
  if (orderAge > 2 * 60 * 60 * 1000) {
    return errorResponse("Orders cannot be cancelled after 2 hours", 400);
  }

  const updated = await prisma.$transaction(async (tx) => {
    // Restore stock
    for (const item of order.items) {
      if (item.variantId) {
        await tx.productVariant.update({
          where: { id: item.variantId },
          data: { stock: { increment: item.quantity } },
        });
      }
      await tx.product.update({
        where: { id: item.productId },
        data: { soldCount: { decrement: item.quantity } },
      });
    }
    
    // Reverse pending affiliate commissions
    const commission = await tx.affiliateCommission.findFirst({
      where: { orderId: params.orderId, status: "PENDING" },
    });
    if (commission) {
      await tx.affiliateCommission.update({
        where: { id: commission.id },
        data: { status: "REVERSED" },
      });
    }

    return tx.order.update({
      where: { id: params.orderId },
      data: {
        status: "CANCELLED",
        statusHistory: {
          create: { status: "CANCELLED", note: `Cancelled by customer. Reason: ${reason}` },
        },
      },
    });
  });
  
  // Send status update email
  try {
    const { sendOrderStatusEmail } = await import("@/lib/email-templates");
    sendOrderStatusEmail({
      to: order.user?.email || order.guestEmail || "",
      customerName: order.user?.name || order.guestName || "Customer",
      orderNumber: order.orderNumber,
      status: "CANCELLED",
    }).catch(console.error);
  } catch (e) {
    console.error("Failed to send cancellation email", e);
  }

  return successResponse(updated);
}
