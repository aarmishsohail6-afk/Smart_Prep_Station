import { Text, Section } from "@react-email/components";
import EmailLayout from "./EmailLayout";
import EmailButton from "./EmailButton";

export default function PasswordResetEmail({
  name,
  resetUrl,
}: {
  name: string;
  resetUrl: string;
}) {
  return (
    <EmailLayout preview="Reset your SmartPrep Station password">
      <Text style={heading}>Reset Your Password</Text>
      <Text style={paragraph}>Hi {name},</Text>
      <Text style={paragraph}>
        We received a request to reset your SmartPrep Station account password.
        Click the button below to set a new password.
      </Text>
      <Section style={{ textAlign: "center", margin: "24px 0" }}>
        <EmailButton href={resetUrl}>Reset My Password</EmailButton>
      </Section>
      <Text style={warningText}>⏰ This link will expire in 1 hour.</Text>
      <Text style={smallText}>
        If you didn't request a password reset, you can safely ignore this
        email — your password will remain unchanged.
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

const warningText = {
  fontSize: "13px",
  color: "#C8FF1F",
  backgroundColor: "rgba(247, 255, 0, 0.1)",
  padding: "10px 14px",
  borderRadius: "8px",
  margin: "16px 0",
};

const smallText = {
  fontSize: "13px",
  color: "#8B8B8B",
  margin: "16px 0 0",
};
