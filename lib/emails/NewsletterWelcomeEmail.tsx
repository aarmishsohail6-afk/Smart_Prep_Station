import { Text, Section, Link } from "@react-email/components";
import { SERIF } from "./theme";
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
    <EmailLayout preview="You're subscribed to the Smart Prep Station newsletter">
      <Text style={heading}>You're in!</Text>
      <Text style={paragraph}>Hi {name || "there"},</Text>
      <Text style={paragraph}>
        Thanks for subscribing to the Smart Prep Station newsletter. You'll be the
        first to hear about new AKU-EB past papers, notes and study materials
        to aid your preparation, along with exclusive offers.
      </Text>

      <Section style={{ textAlign: "center", margin: "28px 0" }}>
        <EmailButton href="https://smartprepstation.store/products">
          Browse study materials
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

const unsubscribeText = {
  fontSize: "12px",
  color: "#7b7166",
  textAlign: "center" as const,
  marginTop: "32px",
};

const unsubscribeLink = {
  color: "#9c4a2f",
  textDecoration: "none",
};
