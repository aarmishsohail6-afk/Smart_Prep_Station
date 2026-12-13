import {
  Body,
  Container,
  Head,
  Html,
  Section,
  Text,
  Link,
  Preview,
} from "@react-email/components";

interface EmailLayoutProps {
  preview: string;
  children: React.ReactNode;
}

export default function EmailLayout({ preview, children }: EmailLayoutProps) {
  return (
    <Html>
      <Head />
      <Preview>{preview}</Preview>
      <Body style={main}>
        <Container style={container}>
          {/* Header */}
          <Section style={header}>
            <Text style={brandName}>SmartPrep Station</Text>
            <Text style={tagline}>Ace Your Exams</Text>
          </Section>

          {/* Content */}
          <Section style={content}>{children}</Section>

          {/* Footer */}
          <Section style={footer}>
            <Text style={footerText}>
              Questions? Contact us at{" "}
              <Link href="mailto:smartprepstation@gmail.com" style={footerLink}>
                smartprepstation@gmail.com
              </Link>
            </Text>
            <Text style={footerText}>
              <Link href="https://smartprepstation.com" style={footerLink}>
                Visit SmartPrep Station
              </Link>
            </Text>
            <Text style={copyright}>
              © {new Date().getFullYear()} SmartPrep Station. All rights reserved.
            </Text>
          </Section>
        </Container>
      </Body>
    </Html>
  );
}

const main = {
  backgroundColor: "#101329",
  fontFamily: "Helvetica, Arial, sans-serif",
  padding: "40px 0",
};

const container = {
  margin: "0 auto",
  maxWidth: "600px",
  backgroundColor: "#161A35",
  borderRadius: "16px",
  overflow: "hidden",
  border: "1px solid rgba(201,198,214,0.14)",
};

const header = {
  backgroundColor: "#1D2244",
  padding: "32px 24px",
  textAlign: "center" as const,
};

const brandName = {
  color: "#C8FF1F",
  fontSize: "26px",
  fontWeight: "bold",
  margin: "0",
};

const tagline = {
  color: "#C9C6D6",
  fontSize: "13px",
  margin: "4px 0 0",
};

const content = {
  padding: "32px 24px",
  color: "#F4F3F8",
};

const footer = {
  padding: "24px",
  borderTop: "1px solid rgba(201,198,214,0.12)",
  textAlign: "center" as const,
  backgroundColor: "#101329",
};

const footerText = {
  color: "#8B8B8B",
  fontSize: "12px",
  margin: "4px 0",
};

const footerLink = {
  color: "#C8FF1F",
  textDecoration: "none",
};

const copyright = {
  color: "#8B8B8B",
  fontSize: "11px",
  marginTop: "12px",
};
