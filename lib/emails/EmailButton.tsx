import { Button } from "@react-email/components";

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

const button = {
  backgroundColor: "#C8FF1F",
  color: "#161A35",
  fontSize: "15px",
  fontWeight: "bold",
  padding: "14px 32px",
  borderRadius: "12px",
  textDecoration: "none",
  textAlign: "center" as const,
  display: "inline-block",
};
