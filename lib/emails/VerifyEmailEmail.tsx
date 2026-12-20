import { Text, Section } from "@react-email/components";
import { SERIF } from "./theme";
import EmailLayout from "./EmailLayout";

export default function VerifyEmailEmail({
  name,
  otp,
}: {
  name: string;
  otp: string;
}) {
  return (
    <EmailLayout preview={`Your Smart Prep Station verification code is ${otp}`}>
      <Text style={heading}>Verify your email</Text>
      <Text style={paragraph}>Hi {name},</Text>
      <Text style={paragraph}>
        Enter this 6-digit verification code to activate your Smart Prep Station account:
      </Text>
      <Section style={otpContainer}>
        <Text style={otpCode}>{otp}</Text>
      </Section>
      <Text style={expiryText}>
        This code expires in 15 minutes.
      </Text>
      <Text style={smallText}>
        If you did not create an account with Smart Prep Station, you can safely ignore this email.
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
  color: "#7b7166",
  lineHeight: "1.6",
  margin: "0 0 16px",
};

const otpContainer = {
  backgroundColor: "#f3ede3",
  border: "1px solid #e4dccd",
  borderRadius: "22px",
  padding: "20px 16px",
  textAlign: "center" as const,
  margin: "24px 0",
};

const otpCode = {
  fontFamily: "'Space Mono', 'Courier New', monospace",
  fontSize: "34px",
  fontWeight: "bold",
  letterSpacing: "10px",
  color: "#9c4a2f",
  margin: "0",
  paddingLeft: "10px",
};

const expiryText = {
  fontSize: "13px",
  color: "#7b7166",
  margin: "12px 0 0",
};

const smallText = {
  fontSize: "13px",
  color: "#7b7166",
  margin: "16px 0 0",
};
