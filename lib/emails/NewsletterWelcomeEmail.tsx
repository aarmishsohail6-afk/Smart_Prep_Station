import { Text, Section, Link } from "@react-email/components";
import EmailLayout from "./EmailLayout";
import EmailButton from "./EmailButton";

export default function NewsletterWelcomeEmail({
  name,
  unsubscribeUrl,
}: {
  name?: string;
  unsubscribeUrl: string;
}) {
  return (
    <EmailLayout preview="You're subscribed! Welcome to the SmartPrep Station Newsletter 🎉">
      <Text style={heading}>You're in! 🎉</Text>
      <Text style={paragraph}>Hi {name || "there"},</Text>
      <Text style={paragraph}>
        Thanks for subscribing to the SmartPrep Station newsletter! You'll be the
        first to hear about new arrivals, premium study materials, and discounts.
      </Text>

      <Section style={{ textAlign: "center", margin: "28px 0" }}>
        <EmailButton href="https://smartprepstation.com/products">
          Shop Now
        </EmailButton>
      </Section>

      <Text style={unsubscribeText}>
        Don't want these emails?{" "}
        <Link href={unsubscribeUrl} style={unsubscribeLink}>
          Unsubscribe here
        </Link>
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

const unsubscribeText = {
  fontSize: "12px",
  color: "#8B8B8B",
  textAlign: "center" as const,
  marginTop: "32px",
};

const unsubscribeLink = {
  color: "#F7FF00",
  textDecoration: "none",
};
