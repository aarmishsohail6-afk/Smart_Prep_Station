import { DELIVERY_ETA_LABEL } from "@/lib/delivery";
import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { successResponse, errorResponse } from "@/lib/api-response";
import { requireAdmin } from "@/lib/auth-helpers";
import { sendOrderStatusEmail } from "@/lib/email-templates";
import { logAdminAction } from "@/lib/activity-log";
import { createCustomerNotification } from "@/lib/notifications";

const STATUS_MESSAGES: Record<string, string> = {
  CONFIRMED: "Your order has been confirmed and is being prepared.",
  PROCESSING: "Your order is now being processed.",
  SHIPPED: "Great news! Your order has been shipped.",
  DELIVERED: "Your order has been delivered. Enjoy!",
  CANCELLED: "Your order has been cancelled.",
  REFUNDED: "Your order has been refunded.",
};

const VALID_STATUSES = [
  "PENDING", "CONFIRMED", "PROCESSING", "SHIPPED",
  "DELIVERED", "CANCELLED", "REFUNDED",
];

export async function PUT(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  const { error, session } = await requireAdmin();
  if (error) return error;

  try {
    const { status, note } = await req.json();

    if (!VALID_STATUSES.includes(status)) {
      return errorResponse("Invalid status", 400);
    }

    const order = await prisma.order.findUnique({
      where: { id: params.id },
      include: { user: { select: { name: true, email: true } }, items: { select: { productName: true } } },
    });

    if (!order) return errorResponse("Order not found", 404);

    const updated = await prisma.order.update({
      where: { id: params.id },
      data: {
        status,
        statusHistory: {
          create: { status, note: note || undefined },
        },
      },
      include: { statusHistory: { orderBy: { createdAt: "asc" } } },
    });

    // === AFFILIATE COMMISSION STATUS UPDATE ===
    if (status === "DELIVERED") {
      const commission = await prisma.affiliateCommission.findFirst({
        where: { orderId: params.id, status: "PENDING" },
      });
      if (commission) {
        await prisma.affiliateCommission.update({
          where: { id: commission.id },
          data: { status: "CONFIRMED" },
        });
        await prisma.affiliate.update({
          where: { id: commission.affiliateId },
          data: {
            totalEarned: { increment: commission.commissionAmount },
            withdrawableBalance: { increment: commission.commissionAmount },
          },
        });
        // Send email notification to affiliate (fire-and-forget)
        const { sendAffiliateCommissionEmail } = await import("@/lib/email-templates");
        const affiliateData = await prisma.affiliate.findUnique({
          where: { id: commission.affiliateId },
          select: { email: true, fullName: true },
        });
        if (affiliateData) {
          sendAffiliateCommissionEmail({
            to: affiliateData.email,
            affiliateName: affiliateData.fullName,
            productName: (commission as any).productName || order.items?.[0]?.productName || "Product",
            commissionAmount: commission.commissionAmount,
            orderValue: commission.orderValue,
          }).catch(() => {});
        }
      }
    } else if (status === "REFUNDED" || status === "CANCELLED") {
      const commission = await prisma.affiliateCommission.findFirst({
        where: { orderId: params.id, status: { in: ["PENDING", "CONFIRMED"] } },
      });
      if (commission) {
        const wasConfirmed = commission.status === "CONFIRMED";
        await prisma.affiliateCommission.update({
          where: { id: commission.id },
          data: { status: "REVERSED" },
        });
        if (wasConfirmed) {
          // Claw back from balance
          await prisma.affiliate.update({
            where: { id: commission.affiliateId },
            data: {
              totalEarned: { decrement: commission.commissionAmount },
              withdrawableBalance: { decrement: commission.commissionAmount },
            },
          });
        }
      }
    }
    // === END AFFILIATE COMMISSION ===

    // ✅ Notify customer — moved AFTER the update, not inside it
    if (order.userId) {
      createCustomerNotification({
        userId: order.userId,
        type: "order_status",
        title: `Order ${order.orderNumber} Updated`,
        message: STATUS_MESSAGES[status] || `Your order status is now: ${status}`,
        link: `/account/orders/${params.id}`,
      }).catch(() => {});
    }

    await logAdminAction({
      adminId: session!.user.id,
      action: "UPDATE",
      entity: "Order",
      entityId: params.id,
      before: { status: order.status },
      after: { status },
    });

    const recipientEmail = order.user?.email || order.guestEmail;
    const recipientName = order.user?.name || order.guestName || "Customer";

    if (recipientEmail) {
      if (status === "SHIPPED") {
        const { sendShippingNotificationEmail } = await import("@/lib/email-templates");
        sendShippingNotificationEmail({
          to: recipientEmail,
          customerName: recipientName,
          orderNumber: order.orderNumber,
          trackingNumber: "Sent via separate email/SMS", // Placeholder since there is no DB field
          estimatedDelivery: DELIVERY_ETA_LABEL,
        }).catch((err) => console.error("Shipping email failed:", err));
      } else {
        sendOrderStatusEmail({
          to: recipientEmail,
          customerName: recipientName,
          orderNumber: order.orderNumber,
          status,
        }).catch((err) => console.error("Status email failed:", err));
      }
    }

    return successResponse(updated);
  } catch (error: any) {
    return errorResponse(error.message, 500);
  }
}
