import {
  Document,
  Page,
  Text,
  View,
  StyleSheet,
  Link,
} from "@react-pdf/renderer";

const styles = StyleSheet.create({
  page: {
    padding: 0,
    fontSize: 10,
    fontFamily: "Helvetica",
    color: "#161A35",
    backgroundColor: "#FFFFFF",
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    backgroundColor: "#161A35",
    padding: 40,
    paddingBottom: 30,
    borderBottomWidth: 4,
    borderBottomColor: "#C8FF1F",
  },
  brandName: {
    fontSize: 24,
    fontWeight: "bold",
    color: "#C8FF1F",
  },
  brandTagline: {
    fontSize: 9,
    color: "#C9C6D6",
    marginTop: 2,
  },
  invoiceTitle: {
    fontSize: 18,
    fontWeight: "bold",
    textAlign: "right",
    color: "#FFFFFF",
  },
  invoiceMeta: {
    fontSize: 9,
    color: "#C9C6D6",
    textAlign: "right",
    marginTop: 4,
  },
  content: {
    padding: 40,
  },
  section: {
    marginBottom: 20,
  },
  row: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  col: {
    flexDirection: "column",
    width: "48%",
  },
  labelText: {
    fontSize: 9,
    color: "#9995AD",
    marginBottom: 3,
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  valueText: {
    fontSize: 10,
    color: "#161A35",
    marginBottom: 2,
    fontWeight: "bold",
  },
  table: {
    marginTop: 10,
  },
  tableHeader: {
    flexDirection: "row",
    backgroundColor: "#1D2244",
    paddingVertical: 8,
    paddingHorizontal: 10,
    borderRadius: 4,
  },
  tableHeaderText: {
    fontSize: 9,
    fontWeight: "bold",
    color: "#FFFFFF",
    textTransform: "uppercase",
  },
  tableRow: {
    flexDirection: "row",
    paddingVertical: 10,
    paddingHorizontal: 10,
    borderBottomWidth: 1,
    borderBottomColor: "#252B54",
  },
  colName: { width: "40%" },
  colQty: { width: "15%", textAlign: "center" },
  colPrice: { width: "20%", textAlign: "right" },
  colTotal: { width: "25%", textAlign: "right" },
  totalsSection: {
    marginTop: 20,
    alignItems: "flex-end",
  },
  totalsRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    width: 200,
    marginBottom: 4,
  },
  totalsLabel: {
    fontSize: 9,
    color: "#9995AD",
  },
  totalsValue: {
    fontSize: 9,
    color: "#161A35",
    fontWeight: "bold",
  },
  grandTotalRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    width: 200,
    marginTop: 6,
    paddingTop: 6,
    borderTopWidth: 2,
    borderTopColor: "#161A35",
  },
  grandTotalLabel: {
    fontSize: 11,
    fontWeight: "bold",
    color: "#161A35",
  },
  grandTotalValue: {
    fontSize: 11,
    fontWeight: "bold",
    color: "#161A35",
  },
  footer: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: "#101329",
    padding: 20,
    textAlign: "center",
  },
  footerText: {
    fontSize: 8,
    color: "#C9C6D6",
    marginBottom: 2,
  },
  footerHighlight: {
    color: "#C8FF1F",
  },
});

interface InvoiceItem {
  productName: string;
  variantName?: string | null;
  quantity: number;
  price: number;
  total: number;
}

interface InvoiceProps {
  orderNumber: string;
  orderDate: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  shippingAddress: string;
  mapPin?: { address: string; coords: string; link: string } | null;
  paymentMethod: string;
  items: InvoiceItem[];
  subtotal: number;
  shippingCost: number;
  discount: number;
  total: number;
}

function formatCurrency(amount: number): string {
  const num = Number(amount);
  if (isNaN(num)) return "Rs. 0";
  return `Rs. ${num.toLocaleString("en-PK")}`;
}

export default function InvoiceDocument({
  orderNumber,
  orderDate,
  customerName,
  customerEmail,
  customerPhone,
  shippingAddress,
  mapPin,
  paymentMethod,
  items,
  subtotal,
  shippingCost,
  discount,
  total,
}: InvoiceProps) {
  return (
    <Document>
      <Page size="A4" style={styles.page}>
        {/* Header */}
        <View style={styles.header}>
          <View>
            <Text style={styles.brandName}>SmartPrep Station</Text>
            <Text style={styles.brandTagline}>Ace Your Exams</Text>
          </View>
          <View>
            <Text style={styles.invoiceTitle}>INVOICE</Text>
            <Text style={styles.invoiceMeta}>{orderNumber}</Text>
            <Text style={styles.invoiceMeta}>{orderDate}</Text>
          </View>
        </View>

        <View style={styles.content}>
          {/* Customer & Shipping Info */}
          <View style={[styles.section, styles.row]}>
            <View style={styles.col}>
              <Text style={styles.labelText}>Billed To</Text>
              <Text style={styles.valueText}>{customerName}</Text>
              <Text style={styles.valueText}>{customerEmail}</Text>
              <Text style={styles.valueText}>{customerPhone}</Text>
            </View>
            <View style={styles.col}>
              <Text style={styles.labelText}>Shipping Address</Text>
              <Text style={styles.valueText}>{shippingAddress}</Text>
              {mapPin && (
                <View style={{ marginTop: 6 }}>
                  <Text style={styles.labelText}>Map Location</Text>
                  {!!mapPin.address && (
                    <Text style={{ fontSize: 9, color: "#161A35", marginBottom: 2 }}>
                      {mapPin.address}
                    </Text>
                  )}
                  <Text style={{ fontSize: 8, color: "#6B6880", marginBottom: 2 }}>
                    {mapPin.coords}
                  </Text>
                  <Link src={mapPin.link} style={{ fontSize: 8, color: "#2563EB" }}>
                    Open in Google Maps
                  </Link>
                </View>
              )}
              <Text style={[styles.labelText, { marginTop: 10 }]}>Payment Method</Text>
              <Text style={styles.valueText}>{paymentMethod}</Text>
            </View>
          </View>

          {/* Items Table */}
          <View style={styles.table}>
            <View style={styles.tableHeader}>
              <Text style={[styles.tableHeaderText, styles.colName]}>Item</Text>
              <Text style={[styles.tableHeaderText, styles.colQty]}>Qty</Text>
              <Text style={[styles.tableHeaderText, styles.colPrice]}>Price</Text>
              <Text style={[styles.tableHeaderText, styles.colTotal]}>Total</Text>
            </View>

            {items.map((item, i) => (
              <View key={i} style={styles.tableRow}>
                <View style={styles.colName}>
                  <Text style={styles.valueText}>{item.productName}</Text>
                  {item.variantName && (
                    <Text style={{ marginTop: 2, fontSize: 8, color: "#6B6880" }}>
                      {item.variantName}
                    </Text>
                  )}
                </View>
                <Text style={[styles.valueText, styles.colQty]}>{item.quantity}</Text>
                <Text style={[styles.valueText, styles.colPrice]}>
                  {formatCurrency(item.price)}
                </Text>
                <Text style={[styles.valueText, styles.colTotal]}>
                  {formatCurrency(item.total)}
                </Text>
              </View>
            ))}
          </View>

          {/* Totals */}
          <View style={styles.totalsSection}>
            <View style={styles.totalsRow}>
              <Text style={styles.totalsLabel}>Subtotal</Text>
              <Text style={styles.totalsValue}>{formatCurrency(subtotal)}</Text>
            </View>
            <View style={styles.totalsRow}>
              <Text style={styles.totalsLabel}>Shipping</Text>
              <Text style={styles.totalsValue}>
                {shippingCost === 0 ? "Free" : formatCurrency(shippingCost)}
              </Text>
            </View>
            {discount > 0 && (
              <View style={styles.totalsRow}>
                <Text style={styles.totalsLabel}>Discount</Text>
                <Text style={styles.totalsValue}>-{formatCurrency(discount)}</Text>
              </View>
            )}
            <View style={styles.grandTotalRow}>
              <Text style={styles.grandTotalLabel}>Total</Text>
              <Text style={styles.grandTotalValue}>{formatCurrency(total)}</Text>
            </View>
          </View>
        </View>

        {/* Footer */}
        <View style={styles.footer}>
          <Text style={styles.footerText}>
            Thank you for shopping with <Text style={styles.footerHighlight}>SmartPrep Station</Text>!
          </Text>
          <Text style={styles.footerText}>
            For questions, contact smartprepstation@gmail.com
          </Text>
        </View>
      </Page>
    </Document>
  );
}