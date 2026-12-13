import { Text, Section } from "@react-email/components";
import EmailLayout from "./EmailLayout";

export default function VerifyEmailEmail({
  name,
  otp,
}: {
  name: string;
  otp: string;
}) {
  return (
    <EmailLayout preview={`Your SmartPrep Station verification code is ${otp}`}>
      <Text style={heading}>Verify your email</Text>
      <Text style={paragraph}>Hi {name},</Text>
      <Text style={paragraph}>
        Enter this 6-digit verification code to activate your SmartPrep Station account:
      </Text>
      <Section style={otpContainer}>
        <Text style={otpCode}>{otp}</Text>
      </Section>
      <Text style={expiryText}>
        This code expires in 15 minutes.
      </Text>
      <Text style={smallText}>
        If you did not create an account with SmartPrep Station, you can safely ignore this email.
      </Text>
    </EmailLayout>
  );
}

const heading = {
  fontSize: "22px",
  fontWeight: "bold",
  color: "#F4F3F8",
  margin: "0 0 16px",
};

const paragraph = {
  fontSize: "15px",
  color: "#C9C6D6",
  lineHeight: "1.6",
  margin: "0 0 16px",
};

const otpContainer = {
  backgroundColor: "#1D2244",
  border: "1px solid rgba(200, 255, 31, 0.35)",
  borderRadius: "12px",
  padding: "20px 16px",
  textAlign: "center" as const,
  margin: "24px 0",
};

const otpCode = {
  fontFamily: "'Space Mono', 'Courier New', monospace",
  fontSize: "34px",
  fontWeight: "bold",
  letterSpacing: "10px",
  color: "#C8FF1F",
  margin: "0",
  paddingLeft: "10px",
};

const expiryText = {
  fontSize: "13px",
  color: "#C9C6D6",
  margin: "12px 0 0",
};

const smallText = {
  fontSize: "13px",
  color: "#9995AD",
  margin: "16px 0 0",
};
