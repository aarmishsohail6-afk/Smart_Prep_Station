import { NextRequest } from "next/server";
import { renderToBuffer } from "@react-pdf/renderer";
import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";
import { hasMapLocation, googleMapsLink, formatCoords } from "@/lib/mapLinks";
import InvoiceDocument from "@/components/pdf/InvoiceDocument";

export async function GET(
  req: NextRequest,
  { params }: { params: { orderId: string } }
) {
  try {
    const session = await auth();

    const order = await prisma.order.findUnique({
      where: { id: params.orderId },
      include: {
        items: true,
        address: true,
        user: { select: { id: true, name: true, email: true } },
      },
    });

    if (!order) {
      return new Response("Order not found", { status: 404 });
    }

    const isAdmin = (session?.user as any)?.role === "ADMIN";
    
    if (order.userId && session?.user?.id !== order.userId && !isAdmin) {
      return new Response("Unauthorized", { status: 403 });
    }

    const customerName = order.user?.name || order.guestName || "Customer";
    const customerEmail = order.user?.email || order.guestEmail || "";
    const customerPhone = order.guestPhone || order.address?.phone || "";

    const addressText = order.address
      ? `${order.address.address}, ${order.address.city}, ${order.address.country} - ${order.address.postalCode}`
      : "N/A";

    const pin = hasMapLocation(order.address as any)
      ? {
          address: order.address!.mapAddress ?? "",
          coords: formatCoords(order.address!.latitude!, order.address!.longitude!),
          link: googleMapsLink(order.address!.latitude!, order.address!.longitude!),
        }
      : null;

    const paymentMethodLabel =
      order.paymentMethod === "CASH_ON_DELIVERY"
        ? "Cash on Delivery"
        : order.paymentMethod;

    const pdfBuffer = await renderToBuffer(
  InvoiceDocument({
    orderNumber: order.orderNumber,
    orderDate: new Date(order.createdAt).toLocaleDateString("en-PK", {
      year: "numeric",
      month: "long",
      day: "numeric",
    }),
    customerName,
    customerEmail,
    customerPhone,
    shippingAddress: addressText,
    mapPin: pin,
    paymentMethod: paymentMethodLabel,
    items: order.items.map((item) => ({
      productName: item.productName,
      variantName: item.variantSnapshot ? (item.variantSnapshot as any).variantName || (item.variantSnapshot as any).sku : null,
      quantity: item.quantity,
      price: item.unitPrice,
      total: item.totalPrice,
    })),
    subtotal: order.subtotal,
    shippingCost: order.shippingCost,
    discount: order.discount,
    total: order.total,
  })
);

    return new Response(pdfBuffer, {
      status: 200,
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `attachment; filename="invoice-${order.orderNumber}.pdf"`,
      },
    });
  } catch (error: any) {
  console.error("Invoice generation error FULL:", JSON.stringify(error, null, 2));
  console.error("Invoice error message:", error?.message);
  console.error("Invoice error stack:", error?.stack);
  return new Response("Failed to generate invoice", { status: 500 });
}
}
