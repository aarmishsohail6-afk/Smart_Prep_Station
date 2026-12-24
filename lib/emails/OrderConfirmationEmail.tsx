import { Text, Section, Row, Column, Hr } from "@react-email/components";
import { SERIF } from "./theme";
import EmailLayout from "./EmailLayout";
import EmailButton from "./EmailButton";

interface OrderItem {
  productName: string;
  variantName?: string | null;
  quantity: number;
  price: number;
  total: number;
  image?: string;
}

export default function OrderConfirmationEmail({
  customerName,
  orderNumber,
  items,
  subtotal,
  shippingCost,
  isExpress,
  discount,
  total,
  address,
  trackUrl,
}: {
  customerName: string;
  orderNumber: string;
  items: OrderItem[];
  subtotal: number;
  shippingCost: number;
  isExpress?: boolean;
  discount: number;
  total: number;
  address: string;
  trackUrl: string;
}) {
  return (
    <EmailLayout preview={`Order confirmed: ${orderNumber}`}>
      <Text style={heading}>Order Confirmed!</Text>
      <Text style={paragraph}>Hi {customerName},</Text>
      <Text style={paragraph}>
        Thank you for your order! We've received it and we're getting it
        ready for shipping.
      </Text>

      <Section style={orderBox}>
        <Text style={orderNumberLabel}>Order Number</Text>
        <Text style={orderNumberValue}>{orderNumber}</Text>
      </Section>

      <Text style={sectionHeading}>Order Items</Text>
      {items.map((item, i) => (
        <Row key={i} style={itemRow}>
          <Column style={{ width: "70%" }}>
            <Text style={itemName}>{item.productName}</Text>
            {item.variantName && (
              <Text style={itemVariant}>{item.variantName}</Text>
            )}
            <Text style={itemQty}>Qty: {item.quantity}</Text>
          </Column>
          <Column style={{ width: "30%", textAlign: "right" as const }}>
            <Text style={itemPrice}>Rs. {item.total.toLocaleString()}</Text>
          </Column>
        </Row>
      ))}

      <Hr style={divider} />

      <Row style={totalsRow}>
        <Column>
          <Text style={totalsLabel}>Subtotal</Text>
        </Column>
        <Column style={{ textAlign: "right" as const }}>
          <Text style={totalsValue}>Rs. {subtotal.toLocaleString()}</Text>
        </Column>
      </Row>
      <Row style={totalsRow}>
        <Column>
          <Text style={totalsLabel}>Shipping</Text>
        </Column>
        <Column style={{ textAlign: "right" as const }}>
          <Text style={totalsValue}>
            {shippingCost === 0 ? "Free" : `Rs. ${shippingCost.toLocaleString()}`}
          </Text>
        </Column>
      </Row>
      {isExpress && (
        <Row style={totalsRow}>
          <Column>
            <Text style={{ ...totalsLabel, fontSize: "12px", marginTop: 0 }}>Express Delivery · estimated within 5 days</Text>
          </Column>
        </Row>
      )}
      {discount > 0 && (
        <Row style={totalsRow}>
          <Column>
            <Text style={totalsLabel}>Discount</Text>
          </Column>
          <Column style={{ textAlign: "right" as const }}>
            <Text style={{ ...totalsValue, color: "#9c4a2f" }}>
              -Rs. {discount.toLocaleString()}
            </Text>
          </Column>
        </Row>
      )}
      <Hr style={divider} />
      <Row style={totalsRow}>
        <Column>
          <Text style={grandTotalLabel}>Total</Text>
        </Column>
        <Column style={{ textAlign: "right" as const }}>
          <Text style={grandTotalValue}>Rs. {total.toLocaleString()}</Text>
        </Column>
      </Row>

      <Text style={sectionHeading}>Shipping Address</Text>
      <Text style={paragraph}>{address}</Text>

      <Section style={{ textAlign: "center", margin: "24px 0" }}>
        <EmailButton href={trackUrl}>Track My Order</EmailButton>
      </Section>
    </EmailLayout>
  );
}

const heading = {
  fontFamily: SERIF,
  letterSpacing: "-0.01em",
  fontSize: "28px",
  fontWeight: "400",
  color: "#2a2521",
  margin: "0 0 16px",
};

const paragraph = {
  fontSize: "15px",
  color: "#5a5148",
  lineHeight: "1.6",
  margin: "0 0 16px",
};

const orderBox = {
  backgroundColor: "#f3ede3",
  borderRadius: "10px",
  padding: "16px",
  textAlign: "center" as const,
  margin: "20px 0",
};

const orderNumberLabel = {
  fontSize: "12px",
  color: "#7b7166",
  margin: "0",
};

const orderNumberValue = {
  fontFamily: SERIF,
  fontSize: "24px",
  fontWeight: "400",
  color: "#9c4a2f",
  margin: "4px 0 0",
};

const sectionHeading = {
  fontSize: "15px",
  fontWeight: "bold",
  color: "#2a2521",
  margin: "20px 0 10px",
};

const itemRow = {
  borderBottom: "1px solid #e4dccd",
  paddingBottom: "10px",
  marginBottom: "10px",
};

const itemName = {
  fontSize: "14px",
  color: "#2a2521",
  margin: "0",
};

const itemVariant = {
  fontSize: "12px",
  color: "#7b7166",
  margin: "2px 0 0",
};

const itemQty = {
  fontSize: "12px",
  color: "#7b7166",
  margin: "2px 0 0",
};

const itemPrice = {
  fontSize: "14px",
  fontWeight: "bold",
  color: "#2a2521",
  margin: "0",
};

const divider = {
  borderColor: "#e4dccd",
  margin: "12px 0",
};

const totalsRow = {
  marginBottom: "4px",
};

const totalsLabel = {
  fontSize: "13px",
  color: "#7b7166",
  margin: "0",
};

const totalsValue = {
  fontSize: "13px",
  color: "#2a2521",
  margin: "0",
};

const grandTotalLabel = {
  fontSize: "15px",
  fontWeight: "bold",
  color: "#2a2521",
  margin: "0",
};

const grandTotalValue = {
  fontSize: "15px",
  fontWeight: "bold",
  color: "#9c4a2f",
  margin: "0",
};
