import { Text, Section } from "@react-email/components";
import { SERIF } from "./theme";
import EmailLayout from "./EmailLayout";
import EmailButton from "./EmailButton";

export default function ShippingNotificationEmail({
  customerName,
  orderNumber,
  estimatedDelivery,
  trackUrl,
}: {
  customerName: string;
  orderNumber: string;
  estimatedDelivery: string;
  trackUrl: string;
}) {
  return (
    <EmailLayout preview={`Your order ${orderNumber} has shipped!`}>
      <Text style={heading}>Your Order Has Shipped!</Text>
      <Text style={paragraph}>Hi {customerName},</Text>
      <Text style={paragraph}>
        Great news — your order is on its way to you!
      </Text>

      <Section style={infoBox}>
        <Text style={infoLabel}>Order Number</Text>
        <Text style={infoValue}>{orderNumber}</Text>

        <Text style={{ ...infoLabel, marginTop: "12px" }}>
          Estimated Delivery
        </Text>
        <Text style={infoValue}>{estimatedDelivery}</Text>
      </Section>

      <Section style={{ textAlign: "center", margin: "24px 0" }}>
        <EmailButton href={trackUrl}>Track My Package</EmailButton>
      </Section>

      <Text style={smallText}>
        We'll notify you again once your order has been delivered.
      </Text>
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

const infoBox = {
  backgroundColor: "#f3ede3",
  borderRadius: "10px",
  padding: "16px",
  margin: "20px 0",
};

const infoLabel = {
  fontSize: "12px",
  color: "#7b7166",
  margin: "0",
};

const infoValue = {
  fontSize: "15px",
  fontWeight: "bold",
  color: "#2a2521",
  margin: "2px 0 0",
};

const smallText = {
  fontSize: "13px",
  color: "#7b7166",
  margin: "16px 0 0",
};
