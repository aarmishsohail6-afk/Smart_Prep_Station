import { Text, Section } from "@react-email/components";
import { SERIF } from "./theme";
import EmailLayout from "./EmailLayout";
import EmailButton from "./EmailButton";

interface Props {
  affiliateName: string;
  productName: string;
  commissionAmount: number;
  orderValue: number;
}

export default function AffiliateCommissionEmail({
  affiliateName,
  productName,
  commissionAmount,
  orderValue,
}: Props) {
  return (
    <EmailLayout preview={`You earned Rs. ${Math.round(commissionAmount)} from referring ${productName}!`}>
      <Text style={heading}>You Earned a Commission!</Text>

      <Text style={paragraph}>Hi {affiliateName},</Text>

      <Text style={paragraph}>
        Great news! A customer placed an order using your referral link, and you've earned a commission.
      </Text>

      <Section style={commissionCard}>
        <Text style={commissionLabel}>Commission Earned</Text>
        <Text style={commissionAmount_}>Rs. {Math.round(commissionAmount)}</Text>
        <Text style={commissionSub}>from an order of Rs. {Math.round(orderValue).toLocaleString("en-US")} (2.5%)</Text>
      </Section>

      <Text style={paragraph}>
        <strong style={{ color: "#2a2521" }}>Product:</strong>{" "}
        <span style={{ color: "#9c4a2f" }}>{productName}</span>
      </Text>

      <Text style={paragraph}>
        This commission is currently <strong style={{ color: "#9c4a2f" }}>CONFIRMED</strong> and has been added
        to your withdrawable balance. You can request a withdrawal once your balance reaches Rs. 1500.
      </Text>

      <Section style={{ textAlign: "center", margin: "24px 0" }}>
        <EmailButton href={`${process.env.NEXTAUTH_URL || "https://smartprepstation.store"}/affiliate/dashboard`}>
          View My Dashboard
        </EmailButton>
      </Section>

      <Text style={footer}>
        Keep sharing your links to earn more commissions. Thank you for being a Smart Prep Station affiliate!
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

const commissionCard = {
  backgroundColor: "#2a2521",
  borderRadius: "22px",
  padding: "36px 24px",
  textAlign: "center" as const,
  margin: "24px 0",
};

const commissionLabel = {
  fontSize: "12px",
  fontWeight: "600",
  color: "#d8c3a3",
  margin: "0 0 18px",
  textTransform: "uppercase" as const,
  letterSpacing: "0.16em",
};

const commissionAmount_ = {
  lineHeight: "1.15",
  fontFamily: SERIF,
  fontSize: "44px",
  fontWeight: "400",
  color: "#fbf8f1",
  margin: "0 0 18px",
};

const commissionSub = {
  fontSize: "14px",
  lineHeight: "1.5",
  color: "#d8c3a3",
  margin: "0",
};

const footer = {
  fontSize: "13px",
  color: "#7b7166",
  lineHeight: "1.5",
  margin: "16px 0 0",
};

