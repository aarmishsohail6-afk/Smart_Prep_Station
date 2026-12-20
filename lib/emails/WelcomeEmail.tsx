import { Text, Section } from "@react-email/components";
import { SERIF } from "./theme";
import EmailLayout from "./EmailLayout";
import EmailButton from "./EmailButton";

export default function WelcomeEmail({
  name,
}: {
  name: string;
}) {
  return (
    <EmailLayout preview={`Welcome to Smart Prep Station, ${name}!`}>
      <Text style={heading}>Welcome to Smart Prep Station, {name}!</Text>
      <Text style={paragraph}>
        We're glad to have you with us. Smart Prep Station brings together
        AKU-EB past papers, notes and study materials for Grades IX to XII, to
        help you prepare for your exams with confidence.
      </Text>
      <Text style={paragraph}>
        Your email is verified. You now have full access to your account, order
        tracking, wishlist, and exclusive member offers.
      </Text>
      <Section style={{ textAlign: "center", margin: "24px 0" }}>
        <EmailButton href={`${process.env.NEXT_PUBLIC_APP_URL || "https://smartprepstation.com"}/products`}>Browse study materials</EmailButton>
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
