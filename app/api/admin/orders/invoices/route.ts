import { NextRequest } from "next/server";
import { renderToBuffer } from "@react-pdf/renderer";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth-helpers";
import InvoiceDocument, { buildInvoiceAssets } from "@/components/pdf/InvoiceDocument";
import { orderToInvoice } from "@/lib/invoice-data";

const MAX_ORDERS = 200; // keeps PDF generation fast (50 pages)

/**
 * Bulk invoices in ONE pdf, 4 invoices per A4 page.
 * Query params (all optional): ids=a,b,c  status  paymentStatus  paymentMethod
 *                              dateFrom  dateTo  search
 */
export async function GET(req: NextRequest) {
  const { error } = await requireAdmin();
  if (error) return error;

  try {
    const sp = new URL(req.url).searchParams;
    const ids = (sp.get("ids") || "").split(",").map((x) => x.trim()).filter(Boolean);
    const status = sp.get("status");
    const paymentStatus = sp.get("paymentStatus");
    const paymentMethod = sp.get("paymentMethod");
    const search = sp.get("search");
    const dateFrom = sp.get("dateFrom");
    const dateTo = sp.get("dateTo");

    const where: any = {};
    if (ids.length) {
      where.id = { in: ids };
    } else {
      if (status && status !== "ALL") where.status = status;
      if (paymentStatus && paymentStatus !== "ALL") where.paymentStatus = paymentStatus;
      if (paymentMethod && paymentMethod !== "ALL") where.paymentMethod = paymentMethod;
      if (search) {
        where.OR = [
          { orderNumber: { contains: search, mode: "insensitive" } },
          { guestEmail: { contains: search, mode: "insensitive" } },
          { user: { email: { contains: search, mode: "insensitive" } } },
        ];
      }
      if (dateFrom || dateTo) {
        where.createdAt = {};
        if (dateFrom) where.createdAt.gte = new Date(dateFrom);
        if (dateTo) {
          const end = new Date(dateTo);
          end.setHours(23, 59, 59, 999);
          where.createdAt.lte = end;
        }
      }
    }

    const orders = await prisma.order.findMany({
      where,
      include: {
        items: true,
        address: true,
        user: { select: { id: true, name: true, email: true } },
      },
      orderBy: { createdAt: "asc" },
      take: MAX_ORDERS + 1,
    });

    if (orders.length === 0) {
      return new Response("No orders match these filters", { status: 404 });
    }
    if (orders.length > MAX_ORDERS) {
      return new Response(`Too many orders. Narrow the filters to ${MAX_ORDERS} or fewer.`, { status: 400 });
    }

    const assets = await buildInvoiceAssets();
    const pdfBuffer = await renderToBuffer(
      InvoiceDocument({ ...assets, invoices: orders.map(orderToInvoice) })
    );

    const stamp = new Date().toISOString().slice(0, 10);
    return new Response(new Uint8Array(pdfBuffer), {
      status: 200,
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `attachment; filename="invoices-${stamp}-${orders.length}-orders.pdf"`,
      },
    });
  } catch (e: any) {
    console.error("Bulk invoice error:", e?.message, e?.stack);
    return new Response("Failed to generate invoices", { status: 500 });
  }
}
