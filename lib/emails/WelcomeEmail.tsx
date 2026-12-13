import { Text, Section } from "@react-email/components";
import EmailLayout from "./EmailLayout";
import EmailButton from "./EmailButton";

export default function WelcomeEmail({
  name,
}: {
  name: string;
}) {
  return (
    <EmailLayout preview={`Welcome to SmartPrep Station, ${name}!`}>
      <Text style={heading}>Welcome to SmartPrep Station, {name}! 🎉</Text>
      <Text style={paragraph}>
        We're thrilled to have you join our community of smart shoppers. At
        SmartPrep Station, we hand-pick premium, life-improving products to make
        your everyday routine easier and more enjoyable.
      </Text>
      <Text style={paragraph}>
        Your email is successfully verified. You now have full access to your account, order
        tracking, wishlist, and exclusive member deals.
      </Text>
      <Section style={{ textAlign: "center", margin: "24px 0" }}>
        <EmailButton href={`${process.env.NEXT_PUBLIC_APP_URL || "https://smartprepstation.com"}/products`}>Shop Now</EmailButton>
      </Section>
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
