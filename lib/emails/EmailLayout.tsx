import {
  Body,
  Container,
  Head,
  Html,
  Section,
  Text,
  Link,
  Img,
  Preview,
} from "@react-email/components";
import { mail, SANS, SERIF, LOGO_CID } from "./theme";

interface EmailLayoutProps {
  preview: string;
  children: React.ReactNode;
}

export default function EmailLayout({ preview, children }: EmailLayoutProps) {
  return (
    <Html>
      <Head>
        {/* web fonts where the mail app allows them; Georgia / Helvetica elsewhere */}
        <link
          href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500&family=Newsreader:ital,wght@0,400;1,400&display=swap"
          rel="stylesheet"
        />
        <meta name="color-scheme" content="light only" />
        <meta name="supported-color-schemes" content="light only" />
      </Head>
      <Preview>{preview}</Preview>
      <Body style={main}>
        <Container style={container}>
          {/* Header */}
          <Section style={header}>
            <Img src={`cid:${LOGO_CID}`} alt="Smart Prep Station" width="190" height="55" style={logo} />
          </Section>

          {/* Content */}
          <Section style={content}>{children}</Section>

          {/* Footer */}
          <Section style={footer}>
            <Text style={footerText}>
              Questions? Write to us at{" "}
              <Link href="mailto:smartprepstation@gmail.com" style={footerLink}>
                smartprepstation@gmail.com
              </Link>
            </Text>
            <Text style={footerText}>
              <Link href="https://smartprepstation.store" style={footerLink}>
                Visit Smart Prep Station
              </Link>
            </Text>
            <Text style={copyright}>
              © {new Date().getFullYear()} Smart Prep Station. All rights reserved.
            </Text>
          </Section>
        </Container>
      </Body>
    </Html>
  );
}

const main = {
  backgroundColor: mail.paper,
  fontFamily: SANS,
  padding: "40px 12px",
};

const container = {
  margin: "0 auto",
  maxWidth: "600px",
  backgroundColor: mail.page,
  borderRadius: "26px",
  overflow: "hidden",
  border: `1px solid ${mail.line}`,
};

const header = {
  backgroundColor: mail.page,
  padding: "30px 24px 28px",
  textAlign: "center" as const,
  borderBottom: `1px solid ${mail.line}`,
};

// If the image is blocked or missing, mail apps show the alt text instead; these font styles
// make that fallback look like the old text header (serif brand name, centred).
const logo = {
  display: "block",
  margin: "0 auto",
  width: "190px",
  maxWidth: "100%",
  height: "auto",
  border: "0",
  outline: "none",
  textDecoration: "none",
  fontFamily: SERIF,
  fontSize: "21px",
  lineHeight: "55px",
  letterSpacing: "-0.02em",
  color: mail.ink,
  textAlign: "center" as const,
};

const content = {
  padding: "34px 28px",
  color: mail.ink,
};

const footer = {
  padding: "24px",
  borderTop: `1px solid ${mail.line}`,
  textAlign: "center" as const,
  backgroundColor: mail.paper2,
};

const footerText = {
  color: mail.dim,
  fontSize: "12.5px",
  margin: "4px 0",
};

const footerLink = {
  color: mail.ink,
  textDecoration: "underline",
};

const copyright = {
  color: mail.dim,
  fontSize: "11px",
  marginTop: "12px",
};
