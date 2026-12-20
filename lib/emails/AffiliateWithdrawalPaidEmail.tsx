import { Text, Section } from "@react-email/components";
import { SERIF } from "./theme";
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
      <Text style={heading}>Your Withdrawal is Processed!</Text>

      <Text style={paragraph}>Hi {affiliateName},</Text>

      <Text style={paragraph}>
        We've successfully processed your withdrawal request. The funds have been transferred to your bank account.
      </Text>

      <Section style={paymentCard}>
        <Text style={paymentLabel}>Amount Transferred</Text>
        <Text style={paymentAmount}>Rs. {amount.toLocaleString("en-US", { minimumFractionDigits: 2 })}</Text>
        <Text style={paymentSub}>
          {bankName} — ****{accountNumber?.slice(-4) || "XXXX"}
        </Text>
      </Section>

      <Text style={paragraph}>
        Please allow <strong style={{ color: "#2a2521" }}>1–3 business days</strong> for the funds to appear in
        your account depending on your bank.
      </Text>

      <Section style={{ textAlign: "center", margin: "24px 0" }}>
        <EmailButton href={`${process.env.NEXTAUTH_URL || "https://smartprepstation.store"}/affiliate/dashboard`}>
          View My Dashboard
        </EmailButton>
      </Section>

      <Text style={footer}>
        Continue sharing your affiliate links to earn more commissions. Thank you for partnering with Smart Prep Station!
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

const paymentCard = {
  backgroundColor: "#f3ede3",
  borderRadius: "12px",
  border: "1px solid #e4dccd",
  padding: "36px 24px",
  textAlign: "center" as const,
  margin: "24px 0",
};

const paymentLabel = {
  fontSize: "12px",
  fontWeight: "600",
  color: "#9c4a2f",
  margin: "0 0 18px",
  textTransform: "uppercase" as const,
  letterSpacing: "0.16em",
};

const paymentAmount = {
  lineHeight: "1.15",
  fontFamily: SERIF,
  fontSize: "44px",
  fontWeight: "400",
  color: "#2a2521",
  margin: "0 0 18px",
};

const paymentSub = {
  fontSize: "14px",
  lineHeight: "1.5",
  color: "#5a5148",
  margin: "0",
};

const footer = {
  fontSize: "13px",
  color: "#7b7166",
  lineHeight: "1.5",
  margin: "16px 0 0",
};

