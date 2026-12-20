import { Text, Section } from "@react-email/components";
import { SERIF } from "./theme";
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
    <EmailLayout preview="Reset your Smart Prep Station password">
      <Text style={heading}>Reset Your Password</Text>
      <Text style={paragraph}>Hi {name},</Text>
      <Text style={paragraph}>
        We received a request to reset your Smart Prep Station account password.
        Click the button below to set a new password.
      </Text>
      <Section style={{ textAlign: "center", margin: "24px 0" }}>
        <EmailButton href={resetUrl}>Reset My Password</EmailButton>
      </Section>
<Text style={warningText}>This link will expire in 1 hour.</Text>
      <Text style={smallText}>
        If you didn't request a password reset, you can safely ignore this
        email — your password will remain unchanged.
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

const warningText = {
  fontSize: "13px",
  color: "#9c4a2f",
  backgroundColor: "rgba(156, 74, 47, 0.09)",
  padding: "10px 14px",
  borderRadius: "8px",
  margin: "16px 0",
};

const smallText = {
  fontSize: "13px",
  color: "#7b7166",
  margin: "16px 0 0",
};
