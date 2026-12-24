import type { InvoiceProps } from "@/components/pdf/InvoiceDocument";
import { hasMapLocation, googleMapsLink, formatCoords } from "@/lib/mapLinks";
import { formatShippingAddress } from "@/lib/formatAddress";

/** Order (with items, address, user included) -> data for the invoice PDF. */
export function orderToInvoice(order: any): InvoiceProps {
  const addr = order.address;
  const isCOD = order.paymentMethod === "CASH_ON_DELIVERY";

  const mapPin = hasMapLocation(addr)
    ? {
        address: addr.mapAddress ?? "",
        coords: formatCoords(addr.latitude, addr.longitude),
        link: googleMapsLink(addr.latitude, addr.longitude),
      }
    : null;

  return {
    orderNumber: order.orderNumber,
    orderDate: new Date(order.createdAt).toLocaleDateString("en-PK", {
      year: "numeric",
      month: "short",
      day: "numeric",
    }),
    customerName: addr?.fullName || order.user?.name || order.guestName || "Customer",
    customerEmail: order.user?.email || order.guestEmail || "",
    customerPhone: addr?.phone || order.guestPhone || "",
    shippingAddress: addr ? formatShippingAddress(addr) : "N/A",
    city: addr?.city || "",
    mapPin,
    paymentMethod: isCOD ? "Cash on Delivery" : String(order.paymentMethod).replace(/_/g, " "),
    isCOD,
    paymentStatus: order.paymentStatus,
    items: order.items.map((item: any) => ({
      productName: item.productName,
      variantName: item.variantSnapshot
        ? (item.variantSnapshot as any).variantName || (item.variantSnapshot as any).sku
        : null,
      quantity: item.quantity,
      price: item.unitPrice,
      total: item.totalPrice,
    })),
    subtotal: order.subtotal,
    shippingCost: order.shippingCost,
    isExpress: (order as any).isExpress ?? false,
    discount: order.discount,
    total: order.total,
    notes: order.notes,
  };
}
