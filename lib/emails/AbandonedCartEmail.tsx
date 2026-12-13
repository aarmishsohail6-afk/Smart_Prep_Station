import { Text, Section, Row, Column, Hr } from "@react-email/components";
import EmailLayout from "./EmailLayout";
import EmailButton from "./EmailButton";

interface CartItem {
  name: string;
  quantity: number;
  price: number;
  image?: string;
}

export default function AbandonedCartEmail({
  customerName,
  items,
  cartTotal,
  checkoutUrl,
}: {
  customerName: string;
  items: CartItem[];
  cartTotal: number;
  checkoutUrl: string;
}) {
  return (
    <EmailLayout preview="You left something behind! Complete your order at SmartPrep Station.">
      <Text style={heading}>You left something behind! 🛒</Text>
      <Text style={paragraph}>Hi {customerName},</Text>
      <Text style={paragraph}>
        You had some great items in your cart. We saved them for you — come
        back and complete your order before they sell out!
      </Text>

      <Section style={cartBox}>
        {items.map((item, i) => (
          <Row key={i} style={itemRow}>
            <Column style={{ width: "70%" }}>
              <Text style={itemName}>{item.name}</Text>
              <Text style={itemQty}>Qty: {item.quantity}</Text>
            </Column>
            <Column style={{ width: "30%", textAlign: "right" as const }}>
              <Text style={itemPrice}>
                Rs. {(item.price * item.quantity).toLocaleString()}
              </Text>
            </Column>
          </Row>
        ))}
        <Hr style={divider} />
        <Row>
          <Column style={{ width: "70%" }}>
            <Text style={totalLabel}>Total</Text>
          </Column>
          <Column style={{ width: "30%", textAlign: "right" as const }}>
            <Text style={totalValue}>
              Rs. {cartTotal.toLocaleString()}
            </Text>
          </Column>
        </Row>
      </Section>

      <Section style={{ textAlign: "center", margin: "28px 0" }}>
        <EmailButton href={checkoutUrl}>
          Complete My Order
        </EmailButton>
      </Section>

      <Text style={smallText}>
        This offer expires soon. Don't miss out on your favourite items!
      </Text>
    </EmailLayout>
  );
}

const heading = {
  fontSize: "22px",
  fontWeight: "bold",
  color: "#FFFFFF",
  margin: "0 0 16px",
};

const paragraph = {
  fontSize: "15px",
  color: "#BFBFBF",
  lineHeight: "1.6",
  margin: "0 0 16px",
};

const cartBox = {
  backgroundColor: "#252B54",
  borderRadius: "10px",
  padding: "16px",
  margin: "20px 0",
};

const itemRow = {
  marginBottom: "8px",
};

const itemName = {
  fontSize: "14px",
  color: "#FFFFFF",
  margin: "0",
  fontWeight: "bold",
};

const itemQty = {
  fontSize: "12px",
  color: "#8B8B8B",
  margin: "2px 0 0",
};

const itemPrice = {
  fontSize: "14px",
  color: "#FFFFFF",
  margin: "0",
};

const divider = {
  borderColor: "#3A2FA0",
  margin: "10px 0",
};

const totalLabel = {
  fontSize: "14px",
  fontWeight: "bold",
  color: "#FFFFFF",
  margin: "0",
};

const totalValue = {
  fontSize: "14px",
  fontWeight: "bold",
  color: "#C8FF1F",
  margin: "0",
};

const smallText = {
  fontSize: "13px",
  color: "#8B8B8B",
  margin: "16px 0 0",
  textAlign: "center" as const,
};
