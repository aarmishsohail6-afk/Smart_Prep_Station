import { Text, Section } from "@react-email/components";
import EmailLayout from "./EmailLayout";
import EmailButton from "./EmailButton";

interface Props {
  affiliateName: string;
  amount: number;
  bankName: string;
  accountNumber: string;
}

export default function AffiliateWithdrawalPaidEmail({
  affiliateName,
  amount,
  bankName,
  accountNumber,
}: Props) {
  return (
    <EmailLayout preview={`Your withdrawal of Rs. ${amount.toFixed(2)} has been processed!`}>
      <Text style={heading}>Your Withdrawal is Processed! ✅</Text>

      <Text style={paragraph}>Hi {affiliateName},</Text>

      <Text style={paragraph}>
        We've successfully processed your withdrawal request. The funds have been transferred to your bank account.
      </Text>

      <Section style={paymentCard}>
        <Text style={paymentLabel}>Amount Transferred</Text>
        <Text style={paymentAmount}>Rs. {amount.toFixed(2)}</Text>
        <Text style={paymentSub}>
          {bankName} — ****{accountNumber?.slice(-4) || "XXXX"}
        </Text>
      </Section>

      <Text style={paragraph}>
        Please allow <strong style={{ color: "#FFFFFF" }}>1–3 business days</strong> for the funds to appear in
        your account depending on your bank.
      </Text>

      <Section style={{ textAlign: "center", margin: "24px 0" }}>
        <EmailButton href={`${process.env.NEXTAUTH_URL || "https://smartprepstation.com"}/affiliate/dashboard`}>
          View My Dashboard
        </EmailButton>
      </Section>

      <Text style={footer}>
        Continue sharing your affiliate links to earn more commissions. Thank you for partnering with SmartPrep Station!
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

const paymentCard = {
  backgroundColor: "#1A117A",
  borderRadius: "12px",
  border: "1px solid rgba(247,255,0,0.3)",
  padding: "24px",
  textAlign: "center" as const,
  margin: "24px 0",
};

const paymentLabel = {
  fontSize: "12px",
  fontWeight: "600",
  color: "#F7FF00",
  margin: "0 0 4px",
  textTransform: "uppercase" as const,
  letterSpacing: "0.05em",
};

const paymentAmount = {
  fontSize: "36px",
  fontWeight: "bold",
  color: "#FFFFFF",
  margin: "4px 0",
};

const paymentSub = {
  fontSize: "13px",
  color: "#BFBFBF",
  margin: "4px 0 0",
};

const footer = {
  fontSize: "13px",
  color: "#8B8B8B",
  lineHeight: "1.5",
  margin: "16px 0 0",
};

