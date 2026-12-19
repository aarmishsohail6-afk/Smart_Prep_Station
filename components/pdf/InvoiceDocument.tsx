import { Document, Page, Text, View, Image, Svg, Rect, Link, StyleSheet } from "@react-pdf/renderer";
import { INVOICE_LOGO_DATA_URI } from "@/lib/invoice-logo";

/**
 * Black & white invoice. One invoice = a quarter of an A4 sheet (148.5mm x 210mm);
 * the same invoice is drawn 4 times per page so it can be printed once, cut along
 * the dashed lines and attached to parcels.
 */

const PAGE_W = 595.28;
const PAGE_H = 841.89;
const LABEL_W = PAGE_W / 2;
const LABEL_H = PAGE_H / 2;
const PAD = 14;
const MAX_ITEMS = 5; // quarter-page invoices
const ITEM_BUDGET = 128; // pt available for table rows on a quarter page (before optional blocks)
const MAX_ITEMS_FULL = 20; // full-page invoices shrink slightly to fit more rows

export const BRAND = {
  name: "SmartPrep Station",
  tagline: "Smart prep, Better results",
  address: "I.I Chundrigar Road, Karachi, Pakistan",
  phone: "+92 334 3520477",
  email: "smartprepstation@gmail.com",
  website: "smartprepstation.liveblog365.com",
  websiteUrl: "https://smartprepstation.liveblog365.com",
};

const INK = "#000000";
const SOFT = "#333333";

const s = StyleSheet.create({
  page: { backgroundColor: "#FFFFFF", fontFamily: "Helvetica", color: INK, flexDirection: "row", flexWrap: "wrap" },
  cell: { width: LABEL_W, height: LABEL_H, padding: PAD, borderRightWidth: 0.5, borderBottomWidth: 0.5, borderColor: INK, borderStyle: "dashed" },
  row: { flexDirection: "row" },
  bold: { fontFamily: "Helvetica-Bold" },
  lbl: { fontFamily: "Helvetica-Bold", fontSize: 6.5, letterSpacing: 0.6, marginBottom: 3 },
  th: { fontFamily: "Helvetica-Bold", fontSize: 6.8, color: "#FFFFFF", letterSpacing: 0.4 },
});

export interface InvoiceItem {
  productName: string;
  variantName?: string | null;
  quantity: number;
  price: number;
  total: number;
}

export interface InvoiceProps {
  orderNumber: string;
  orderDate: string;
  customerName: string;
  customerEmail?: string;
  customerPhone: string;
  shippingAddress: string;
  city?: string;
  /** Optional precise delivery pin chosen on the map at checkout */
  mapPin?: { address: string; coords: string; link: string } | null;
  paymentMethod: string;
  isCOD: boolean;
  paymentStatus?: string;
  items: InvoiceItem[];
  subtotal: number;
  shippingCost: number;
  discount: number;
  total: number;
  notes?: string | null;
}

export interface InvoiceAssets {
  qrMatrix: boolean[][];
  logoPath: string;
}

// Pre-computed QR code (error correction M) for BRAND.websiteUrl - no external package needed.
// If the website URL ever changes, regenerate this matrix.
const QR_ROWS = [
  "11111110111011000111101111111",
  "10000010100101001010001000001",
  "10111010001101000011001011101",
  "10111010100111111101001011101",
  "10111010010100110001001011101",
  "10000010000000001111001000001",
  "11111110101010101010101111111",
  "00000000110000011100000000000",
  "10110111001100100101101001011",
  "01110001110111000111101110001",
  "11111010100101001010010110110",
  "01011101100001111001001000001",
  "11001011011001111100000101100",
  "11111100000111110001011000111",
  "01001111010011100011001100111",
  "00010001100110101010110010010",
  "10111111101110100010010111010",
  "00001100011110010100110101110",
  "10010110110011111010110110100",
  "00110001000111111111101010100",
  "01111110110011111111111111100",
  "00000000101000001001100011111",
  "11111110101000100011101011010",
  "10000010111001100000100011001",
  "10111010011010000100111110111",
  "10111010100111011100110111001",
  "10111010111011001011000100101",
  "10000010011010100001100101010",
  "11111110110000100011110101010",
];

/** Logo path + QR matrix; built once and reused for the 4 copies. */
export async function buildInvoiceAssets(): Promise<InvoiceAssets> {
  const qrMatrix = QR_ROWS.map((r) => r.split("").map((c) => c === "1"));
  return { qrMatrix, logoPath: INVOICE_LOGO_DATA_URI };
}

function rs(n: number) {
  const v = Number(n);
  return `Rs. ${Number.isFinite(v) ? Math.round(v).toLocaleString("en-US") : "0"}`;
}

function Qr({ matrix, size }: { matrix: boolean[][]; size: number }) {
  const quiet = 1;
  const n = matrix.length + quiet * 2;
  const u = size / n;
  const rects: JSX.Element[] = [];
  matrix.forEach((row, y) =>
    row.forEach((on, x) => {
      if (on) rects.push(<Rect key={`${x}-${y}`} x={(x + quiet) * u} y={(y + quiet) * u} width={u + 0.15} height={u + 0.15} fill={INK} />);
    })
  );
  return (
    <Svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
      {rects}
    </Svg>
  );
}

function Field({ label, value, bold, size = 7.5 }: { label: string; value: string; bold?: boolean; size?: number }) {
  return (
    <View style={{ flexDirection: "row", marginBottom: 2.5 }}>
      <Text style={{ fontSize: 7, width: 40, color: SOFT }}>{label}</Text>
      <Text style={[{ fontSize: size, flex: 1 }, bold ? s.bold : {}]}>{value || "-"}</Text>
    </View>
  );
}

/** Estimated table row height (long names wrap onto 2 lines; a variant adds a small line). */
function rowHeight(it: InvoiceItem) {
  const name = it.productName.length > 52 ? 52 : it.productName.length;
  return name > 34 ? 29 : it.variantName ? 21 : 17;
}

/** Rows that fit in `budget` pt; the rest are summarised as "+ N more". */
function fitItems(items: InvoiceItem[], budget: number, max: number) {
  let used = 0;
  const shown: InvoiceItem[] = [];
  for (const it of items) {
    const h = rowHeight(it);
    if (shown.length >= max || (shown.length > 0 && used + h > budget)) break;
    shown.push(it);
    used += h;
  }
  return shown;
}

/** Extra vertical space taken by optional blocks (map pin, discount line, long address). */
function extrasHeight(p: InvoiceProps) {
  return (p.mapPin ? 22 : 0) + (p.discount > 0 ? 14 : 0) + (p.shippingAddress.length > 70 ? 15 : 0);
}

/** Full-page mode: the same design drawn at `scale` (2x for short orders, a bit less for long ones). */
function fullScale(p: InvoiceProps) {
  const rows = p.items.slice(0, MAX_ITEMS_FULL).reduce((a, it) => a + rowHeight(it), 0);
  return Math.min(2, Math.max(1.1, PAGE_H / (275 + extrasHeight(p) + rows)));
}

function Invoice({ p, assets, scale }: { p: InvoiceProps; assets: InvoiceAssets; scale?: number }) {
  const full = !!scale;
  const shown = full ? p.items.slice(0, MAX_ITEMS_FULL) : fitItems(p.items, ITEM_BUDGET - extrasHeight(p), MAX_ITEMS);
  const extra = p.items.length - shown.length;
  const paidLabel = p.paymentStatus === "PAID" ? "Paid" : p.isCOD ? "Pay on delivery" : "Pending";

  return (
    <View
      style={
        scale
          ? { width: PAGE_W / scale, height: PAGE_H / scale, padding: PAD, transform: `scale(${scale})`, transformOrigin: "0 0" }
          : s.cell
      }
    >
      {/* Header */}
      <View style={[s.row, { justifyContent: "space-between", alignItems: "flex-end", paddingBottom: 7, borderBottomWidth: 2, borderColor: INK }]}>
        <View>
          <Image src={assets.logoPath} style={{ width: 112, height: 32 }} />
        </View>
        <View style={{ alignItems: "flex-end" }}>
          <Text style={[s.bold, { fontSize: 18, letterSpacing: 2 }]}>INVOICE</Text>
          <Text style={{ fontSize: 6.5, color: SOFT, marginTop: 1 }}>{BRAND.tagline}</Text>
        </View>
      </View>

      {/* Customer + order details */}
      <View style={[s.row, { marginTop: 9 }]}>
        <View style={{ width: "50%", paddingRight: 8 }}>
          <Text style={s.lbl}>BILLED &amp; DELIVER TO</Text>
          <Text style={[s.bold, { fontSize: 9.5, marginBottom: 3 }]}>{p.customerName}</Text>
          <Field label="Phone" value={p.customerPhone} />
          <Field label="Email" value={p.customerEmail || ""} />
          <Field label="Address" value={p.shippingAddress} />
          {p.mapPin && (
            <View style={{ flexDirection: "row", marginBottom: 2.5 }}>
              <Text style={{ fontSize: 7, width: 40, color: SOFT }}>Map</Text>
              <View style={{ flex: 1 }}>
                <Link src={p.mapPin.link} style={{ fontSize: 7.5, color: INK, textDecoration: "underline" }}>
                  Open in Google Maps
                </Link>
                <Text style={{ fontSize: 6.3, color: SOFT, marginTop: 1 }}>{p.mapPin.coords}</Text>
              </View>
            </View>
          )}
        </View>
        <View style={{ width: "50%", borderWidth: 1, borderColor: INK, padding: 5 }}>
          <Text style={s.lbl}>ORDER DETAILS</Text>
          <Field label="Order No." value={p.orderNumber} bold size={6.6} />
          <Field label="Date" value={p.orderDate} />
          <Field label="Payment" value={p.paymentMethod} />
          <Field label="Status" value={paidLabel} />
        </View>
      </View>

      {/* Items table */}
      <View style={{ marginTop: 9 }}>
        <View style={[s.row, { backgroundColor: INK, paddingVertical: 4, paddingHorizontal: 4 }]}>
          <Text style={[s.th, { width: "50%" }]}>ITEM</Text>
          <Text style={[s.th, { width: "10%", textAlign: "center" }]}>QTY</Text>
          <Text style={[s.th, { width: "19%", textAlign: "right" }]}>PRICE</Text>
          <Text style={[s.th, { width: "21%", textAlign: "right" }]}>TOTAL</Text>
        </View>
        {shown.map((it, i) => (
          <View key={i} wrap={false} style={[s.row, { paddingVertical: 3.5, paddingHorizontal: 4, borderBottomWidth: 0.5, borderColor: INK }]}>
            <View style={{ width: "50%", paddingRight: 4 }}>
              <Text style={[s.bold, { fontSize: 7.3 }]}>
                {it.productName.length > 52 ? it.productName.slice(0, 51) + "…" : it.productName}
              </Text>
              {it.variantName ? <Text style={{ fontSize: 6.3, color: SOFT, marginTop: 1 }}>Variant: {it.variantName}</Text> : null}
            </View>
            <Text style={{ fontSize: 7.3, width: "10%", textAlign: "center" }}>{it.quantity}</Text>
            <Text style={{ fontSize: 7.3, width: "19%", textAlign: "right" }}>{rs(it.price)}</Text>
            <Text style={[s.bold, { fontSize: 7.3, width: "21%", textAlign: "right" }]}>{rs(it.total)}</Text>
          </View>
        ))}
        {extra > 0 && <Text style={{ fontSize: 6.5, marginTop: 3, paddingHorizontal: 4 }}>+ {extra} more item(s) in this order</Text>}
      </View>

      {/* Totals */}
      <View style={{ alignItems: "flex-end", marginTop: 7 }}>
        <View style={{ width: 150 }}>
          <View style={[s.row, { justifyContent: "space-between", marginBottom: 2.5 }]}>
            <Text style={{ fontSize: 7.5 }}>Subtotal</Text>
            <Text style={{ fontSize: 7.5 }}>{rs(p.subtotal)}</Text>
          </View>
          <View style={[s.row, { justifyContent: "space-between", marginBottom: 2.5 }]}>
            <Text style={{ fontSize: 7.5 }}>Shipping</Text>
            <Text style={{ fontSize: 7.5 }}>{p.shippingCost === 0 ? "Free" : rs(p.shippingCost)}</Text>
          </View>
          {p.discount > 0 && (
            <View style={[s.row, { justifyContent: "space-between", marginBottom: 2.5 }]}>
              <Text style={{ fontSize: 7.5 }}>Discount</Text>
              <Text style={{ fontSize: 7.5 }}>- {rs(p.discount)}</Text>
            </View>
          )}
          <View style={[s.row, { justifyContent: "space-between", borderTopWidth: 1.5, borderBottomWidth: 1.5, borderColor: INK, paddingVertical: 4, marginTop: 2 }]}>
            <Text style={[s.bold, { fontSize: 9.5 }]}>TOTAL</Text>
            <Text style={[s.bold, { fontSize: 9.5 }]}>{rs(p.total)}</Text>
          </View>
          {p.isCOD && p.paymentStatus !== "PAID" && (
            <Text style={{ fontSize: 6.5, textAlign: "right", marginTop: 3 }}>Please pay {rs(p.total)} on delivery</Text>
          )}
        </View>
      </View>

      {/* Footer: website QR + brand contact */}
      <View style={{ position: "absolute", left: PAD, right: PAD, bottom: PAD, borderTopWidth: 0.75, borderColor: INK, paddingTop: 6, flexDirection: "row", alignItems: "center" }}>
        <View style={{ width: 54, height: 54, borderWidth: 0.75, borderColor: INK, alignItems: "center", justifyContent: "center" }}>
          <Qr matrix={assets.qrMatrix} size={50} />
        </View>
        <View style={{ marginLeft: 9, flex: 1 }}>
          <Text style={[s.bold, { fontSize: 8, marginBottom: 2 }]}>Thank you for shopping with {BRAND.name}!</Text>
          <Text style={{ fontSize: 6.5, marginBottom: 1 }}>{BRAND.address}</Text>
          <Text style={{ fontSize: 6.5, marginBottom: 1 }}>Phone: {BRAND.phone}  |  Email: {BRAND.email}</Text>
          <Text style={{ fontSize: 6.5 }}>Web: {BRAND.website}  (scan QR to visit)</Text>
        </View>
      </View>
    </View>
  );
}

/**
 * One or many invoices.
 *  - layout "quarter" (default, used by admin): up to 4 invoices per A4 page (2 x 2). A single
 *    invoice only fills the top-left quarter; 8 invoices fill exactly 2 pages.
 *  - layout "full" (used for customers): one invoice per page, filling the whole A4 page.
 */
export default function InvoiceDocument({
  invoices,
  layout = "quarter",
  ...assets
}: { invoices: InvoiceProps[]; layout?: "quarter" | "full" } & InvoiceAssets) {
  const title = invoices.length === 1 ? `Invoice ${invoices[0].orderNumber}` : `Invoices (${invoices.length})`;

  if (layout === "full") {
    return (
      <Document title={title}>
        {invoices.map((inv, i) => (
          <Page key={i} size="A4" style={{ backgroundColor: "#FFFFFF", fontFamily: "Helvetica", color: INK }}>
            <Invoice p={inv} assets={assets} scale={fullScale(inv)} />
          </Page>
        ))}
      </Document>
    );
  }

  const pages: InvoiceProps[][] = [];
  for (let i = 0; i < invoices.length; i += 4) pages.push(invoices.slice(i, i + 4));
  return (
    <Document title={title}>
      {pages.map((group, pi) => (
        <Page key={pi} size="A4" style={s.page}>
          {group.map((inv, i) => (
            <Invoice key={i} p={inv} assets={assets} />
          ))}
        </Page>
      ))}
    </Document>
  );
}
