import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { successResponse, errorResponse } from "@/lib/api-response";
import { requireAdmin } from "@/lib/auth-helpers";
import { sendAbandonedCartEmail } from "@/lib/email-templates";

export async function POST(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  const { error } = await requireAdmin();
  if (error) return error;

  try {
    const cart = await prisma.abandonedCart.findUnique({
      where: { id: params.id },
    });

    if (!cart) return errorResponse("Abandoned cart not found", 404);
    if (cart.recoveredAt) return errorResponse("This cart has already been recovered", 400);

    let items: any[] = [];
    try {
      items = JSON.parse(cart.items);
    } catch {}

    if (items.length === 0) {
      return errorResponse("No items in this cart", 400);
    }

    // Get customer name from user or email prefix
    let customerName = cart.email.split("@")[0];
    if (cart.userId) {
      const user = await prisma.user.findUnique({
        where: { id: cart.userId },
        select: { name: true },
      });
      if (user?.name) customerName = user.name;
    }

    await sendAbandonedCartEmail({
      to: cart.email,
      customerName,
      items: items.map((i) => ({
        name: i.name || i.productName || "Product",
        quantity: i.quantity || 1,
        price: i.price || 0,
      })),
      cartTotal: cart.totalValue,
    });

    return successResponse({ message: `Reminder sent to ${cart.email}` });
  } catch (error: any) {
    return errorResponse(error.message, 500);
  }
}
