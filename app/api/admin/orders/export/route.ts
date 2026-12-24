import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { errorResponse } from "@/lib/api-response";
import { requireAdmin } from "@/lib/auth-helpers";

// Store time is Pakistan Standard Time (UTC+5, no DST).
const PKT_OFFSET_MS = 5 * 60 * 60 * 1000;
const DAY_MS = 24 * 60 * 60 * 1000;
const MAX_ROWS = 20000;

const STATUSES = ["PENDING", "CONFIRMED", "PROCESSING", "SHIPPED", "DELIVERED", "CANCELLED", "REFUNDED"];

/** UTC instant of 00:00 PKT for the PKT calendar day that contains `ms`. */
function pktDayStart(ms: number) {
  const local = ms + PKT_OFFSET_MS;
  return local - (((local % DAY_MS) + DAY_MS) % DAY_MS) - PKT_OFFSET_MS;
}

function parseYmd(s: string | null): number | null {
  if (!s || !/^\d{4}-\d{2}-\d{2}$/.test(s)) return null;
  const [y, m, d] = s.split("-").map(Number);
  const t = Date.UTC(y, m - 1, d) - PKT_OFFSET_MS;
  return Number.isNaN(t) ? null : t;
}

/** Returns [from, toExclusive] in UTC ms, or null for "all time". */
function resolveRange(period: string, dateFrom: string | null, dateTo: string | null): [number | null, number | null] | "invalid" {
  const now = Date.now();
  const today = pktDayStart(now);
  const local = new Date(now + PKT_OFFSET_MS);
  const y = local.getUTCFullYear();
  const m = local.getUTCMonth();

  switch (period) {
    case "all":
      return [null, null];
    case "today":
      return [today, today + DAY_MS];
    case "yesterday":
      return [today - DAY_MS, today];
    case "last7":
      return [today - 6 * DAY_MS, today + DAY_MS];
    case "last30":
      return [today - 29 * DAY_MS, today + DAY_MS];
    case "thisMonth":
      return [Date.UTC(y, m, 1) - PKT_OFFSET_MS, Date.UTC(y, m + 1, 1) - PKT_OFFSET_MS];
    case "lastMonth":
      return [Date.UTC(y, m - 1, 1) - PKT_OFFSET_MS, Date.UTC(y, m, 1) - PKT_OFFSET_MS];
    case "thisYear":
      return [Date.UTC(y, 0, 1) - PKT_OFFSET_MS, Date.UTC(y + 1, 0, 1) - PKT_OFFSET_MS];
    case "custom": {
      const from = parseYmd(dateFrom);
      const to = parseYmd(dateTo);
      if (dateFrom && from === null) return "invalid";
      if (dateTo && to === null) return "invalid";
      if (from === null && to === null) return "invalid";
      return [from, to === null ? null : to + DAY_MS];
    }
    default:
      return "invalid";
  }
}

function fmtPkt(d: Date) {
  const l = new Date(d.getTime() + PKT_OFFSET_MS);
  const p = (n: number) => String(n).padStart(2, "0");
  return `${l.getUTCFullYear()}-${p(l.getUTCMonth() + 1)}-${p(l.getUTCDate())} ${p(l.getUTCHours())}:${p(l.getUTCMinutes())}`;
}

/** Quote a cell; neutralise spreadsheet formulas in text coming from customers. */
function cell(v: unknown): string {
  if (v === null || v === undefined) return "";
  let s = typeof v === "number" ? String(v) : String(v);
  if (typeof v === "string" && /^([=@\t\r]|[+-](?![\d\s().-]*$))/.test(s)) s = "'" + s;
  return `"${s.replace(/"/g, '""')}"`;
}

export async function GET(req: NextRequest) {
  const { error } = await requireAdmin();
  if (error) return error;

  const sp = new URL(req.url).searchParams;
  const status = (sp.get("status") || "ALL").toUpperCase();
  const period = sp.get("period") || "all";
  const search = sp.get("search")?.trim();

  if (status !== "ALL" && !STATUSES.includes(status)) return errorResponse("Invalid status.", 400);
  const range = resolveRange(period, sp.get("dateFrom"), sp.get("dateTo"));
  if (range === "invalid") return errorResponse("Invalid date range.", 400);

  const where: any = {};
  if (status !== "ALL") where.status = status;
  if (range[0] !== null || range[1] !== null) {
    where.createdAt = {};
    if (range[0] !== null) where.createdAt.gte = new Date(range[0]);
    if (range[1] !== null) where.createdAt.lt = new Date(range[1]);
  }
  if (search) {
    where.OR = [
      { orderNumber: { contains: search, mode: "insensitive" } },
      { guestEmail: { contains: search, mode: "insensitive" } },
      { user: { email: { contains: search, mode: "insensitive" } } },
    ];
  }

  const orders = await prisma.order.findMany({
    where,
    orderBy: { createdAt: "desc" },
    take: MAX_ROWS,
    include: {
      user: { select: { name: true, email: true, phone: true } },
      address: true,
      items: { select: { productName: true, quantity: true, unitPrice: true, variantSnapshot: true } },
    },
  });

  const header = [
    "Order Number", "Date (PKT)", "Status", "Payment Method", "Payment Status",
    "Customer Name", "Customer Email", "Customer Phone",
    "Ship To Name", "Ship To Phone", "Address", "City", "Postal Code", "Country",
    "Items Count", "Items", "Subtotal", "Shipping", "Delivery Type", "Tax", "Discount", "Total",
    "Coupon Code", "Notes",
  ];

  const lines = [header.map(cell).join(",")];
  for (const o of orders) {
    const itemsText = o.items.map((i) => `${i.productName} x${i.quantity}`).join("; ");
    const qty = o.items.reduce((n, i) => n + i.quantity, 0);
    lines.push(
      [
        o.orderNumber,
        fmtPkt(o.createdAt),
        o.status,
        o.paymentMethod,
        o.paymentStatus,
        o.user?.name || o.guestName || o.address?.fullName || "",
        o.user?.email || o.guestEmail || "",
        o.user?.phone || o.guestPhone || o.address?.phone || "",
        o.address?.fullName || "",
        o.address?.phone || "",
        o.address?.address || "",
        o.address?.city || "",
        o.address?.postalCode || "",
        o.address?.country || "",
        qty,
        itemsText,
        o.subtotal,
        o.shippingCost,
        (o as any).isExpress ? "Express" : "Standard",
        o.tax,
        o.discount,
        o.total,
        o.couponCode || "",
        o.notes || "",
      ]
        .map(cell)
        .join(",")
    );
  }

  const stamp = fmtPkt(new Date()).slice(0, 10);
  const name = `orders-${status === "ALL" ? "all" : status.toLowerCase()}-${period}-${stamp}.csv`;

  return new Response("\uFEFF" + lines.join("\r\n") + "\r\n", {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="${name}"`,
      "Cache-Control": "no-store",
      "X-Row-Count": String(orders.length),
    },
  });
}
