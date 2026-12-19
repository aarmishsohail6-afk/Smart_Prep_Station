import { NextRequest } from "next/server";
import { renderToBuffer } from "@react-pdf/renderer";
import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";
import InvoiceDocument, { buildInvoiceAssets } from "@/components/pdf/InvoiceDocument";
import { orderToInvoice } from "@/lib/invoice-data";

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

    // Admin: quarter-page invoice (easy to print 4 per sheet). Customer: full A4 page.
    const assets = await buildInvoiceAssets();
    const pdfBuffer = await renderToBuffer(
      InvoiceDocument({
        ...assets,
        invoices: [orderToInvoice(order)],
        layout: isAdmin ? "quarter" : "full",
      })
    );

    return new Response(new Uint8Array(pdfBuffer), {
      status: 200,
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `attachment; filename="invoice-${order.orderNumber}.pdf"`,
      },
    });
  } catch (error: any) {
    console.error("Invoice generation error:", error?.message);
    console.error("Invoice error stack:", error?.stack);
    return new Response("Failed to generate invoice", { status: 500 });
  }
}
