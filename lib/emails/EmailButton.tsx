import { Button } from "@react-email/components";
import { mail, SANS } from "./theme";

export default function EmailButton({
  href,
  children,
}: {
  href: string;
  children: React.ReactNode;
}) {
  return (
    <Button href={href} style={button}>
      {children}
    </Button>
  );
}

// the landing page's ink pill
const button = {
  backgroundColor: mail.ink,
  color: mail.page,
  fontFamily: SANS,
  fontSize: "14px",
  fontWeight: "500",
  padding: "15px 34px",
  borderRadius: "999px",
  textDecoration: "none",
  textAlign: "center" as const,
  display: "inline-block",
};
