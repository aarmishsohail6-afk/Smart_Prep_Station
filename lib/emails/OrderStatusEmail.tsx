import { Text, Section } from "@react-email/components";
import { SERIF } from "./theme";
import EmailLayout from "./EmailLayout";
import EmailButton from "./EmailButton";

const STATUS_FLOW = ["PENDING", "CONFIRMED", "PROCESSING", "SHIPPED", "DELIVERED"];

const STATUS_MESSAGES: Record<string, string> = {
  CONFIRMED: "Your order has been confirmed and is being prepared.",
  PROCESSING: "Your order is now being processed and packed.",
  SHIPPED: "Great news! Your order is on its way.",
  DELIVERED: "Your order has been delivered. We hope you love it!",
  CANCELLED: "Your order has been cancelled.",
  REFUNDED: "Your order has been refunded.",
};

export default function OrderStatusEmail({
  customerName,
  orderNumber,
  status,
  trackUrl,
}: {
  customerName: string;
  orderNumber: string;
  status: string;
  trackUrl: string;
}) {
  const currentIndex = STATUS_FLOW.indexOf(status);
  const isCancelled = status === "CANCELLED" || status === "REFUNDED";
  const message = STATUS_MESSAGES[status] || `Your order status is now: ${status}`;

  return (
    <EmailLayout preview={`Order ${orderNumber} update: ${status}`}>
      <Text style={heading}>Order Update</Text>
      <Text style={paragraph}>Hi {customerName},</Text>
      <Text style={paragraph}>{message}</Text>

      <Section style={orderBox}>
        <Text style={orderNumberLabel}>Order Number</Text>
        <Text style={orderNumberValue}>{orderNumber}</Text>
      </Section>

      {/* Visual status timeline */}
      {!isCancelled && (
        <table width="100%" cellPadding="0" cellSpacing="0" style={{ margin: "20px auto", maxWidth: "250px" }}>
          <tbody>
            {STATUS_FLOW.map((s, i) => {
              const isCompleted = i <= currentIndex;
              const isLast = i === STATUS_FLOW.length - 1;
              return (
                <tr key={s}>
                  <td style={{ width: "40px", verticalAlign: "top", textAlign: "center" as const }}>
                    <div
                      style={{
                        width: "28px",
                        height: "28px",
                        borderRadius: "50%",
                        backgroundColor: isCompleted ? "#2a2521" : "#ebe3d6",
                        margin: "0 auto",
                        lineHeight: "28px",
                        fontSize: "12px",
                        fontWeight: "bold",
                        color: isCompleted ? "#fbf8f1" : "#7b7166",
                      }}
                    >
                      {i + 1}
                    </div>
                    {!isLast && (
                      <div
                        style={{
                          width: "2px",
                          height: "28px",
                          backgroundColor: i < currentIndex ? "#2a2521" : "#e4dccd",
                          margin: "4px auto",
                        }}
                      />
                    )}
                  </td>
                  <td style={{ verticalAlign: "top", paddingLeft: "16px", paddingTop: "4px", paddingBottom: "16px" }}>
                    <Text style={{ fontSize: "14px", fontWeight: "bold", color: isCompleted ? "#2a2521" : "#7b7166", margin: "0", letterSpacing: "1px" }}>
                      {s}
                    </Text>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      )}

      <Section style={{ textAlign: "center", margin: "24px 0" }}>
        <EmailButton href={trackUrl}>View Order Details</EmailButton>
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
