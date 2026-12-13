import { Text, Section } from "@react-email/components";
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
      <Text style={heading}>You Earned a Commission! 🎉</Text>

      <Text style={paragraph}>Hi {affiliateName},</Text>

      <Text style={paragraph}>
        Great news! A customer placed an order using your referral link, and you've earned a commission.
      </Text>

      <Section style={commissionCard}>
        <Text style={commissionLabel}>Commission Earned</Text>
        <Text style={commissionAmount_}>Rs. {Math.round(commissionAmount)}</Text>
        <Text style={commissionSub}>from an order of Rs. {Math.round(orderValue)} (2.5%)</Text>
      </Section>

      <Text style={paragraph}>
        <strong style={{ color: "#FFFFFF" }}>Product:</strong>{" "}
        <span style={{ color: "#F7FF00" }}>{productName}</span>
      </Text>

      <Text style={paragraph}>
        This commission is currently <strong style={{ color: "#F7FF00" }}>CONFIRMED</strong> and has been added
        to your withdrawable balance. You can request a withdrawal once your balance reaches Rs. 1500.
      </Text>

      <Section style={{ textAlign: "center", margin: "24px 0" }}>
        <EmailButton href={`${process.env.NEXTAUTH_URL || "https://smartprepstation.com"}/affiliate/dashboard`}>
          View My Dashboard
        </EmailButton>
      </Section>

      <Text style={footer}>
        Keep sharing your links to earn more commissions. Thank you for being a SmartPrep Station affiliate!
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

const commissionCard = {
  backgroundColor: "#F7FF00",
  borderRadius: "12px",
  padding: "24px",
  textAlign: "center" as const,
  margin: "24px 0",
};

const commissionLabel = {
  fontSize: "12px",
  fontWeight: "600",
  color: "#0C064D",
  margin: "0 0 4px",
  textTransform: "uppercase" as const,
  letterSpacing: "0.05em",
};

const commissionAmount_ = {
  fontSize: "36px",
  fontWeight: "bold",
  color: "#0C064D",
  margin: "4px 0",
};

const commissionSub = {
  fontSize: "13px",
  color: "#232161",
  margin: "4px 0 0",
};

const footer = {
  fontSize: "13px",
  color: "#8B8B8B",
  lineHeight: "1.5",
  margin: "16px 0 0",
};

