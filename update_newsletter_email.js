
const fs = require("fs");
const file = "c:/Users/sohail/Desktop/trendify/lib/email-templates.ts";
let code = fs.readFileSync(file, "utf8");

const newFunc = `
export async function sendNewsletterWelcomeEmail({
  to,
  name,
  unsubscribeUrl,
}: {
  to: string;
  name?: string;
  unsubscribeUrl: string;
}) {
  const { render } = await import("@react-email/components");
  const NewsletterWelcomeEmail = (await import("@/lib/emails/NewsletterWelcomeEmail")).default;
  const html = await render(NewsletterWelcomeEmail({ name, unsubscribeUrl }));

  await sendEmail({
    to,
    subject: "Welcome to the SmartPrep Station Newsletter!",
    html,
    template: "newsletter-welcome",
  });
}
`;

fs.writeFileSync(file, code + newFunc);

