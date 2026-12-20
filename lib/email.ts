import nodemailer from "nodemailer";
import path from "path";
import fs from "fs";
import { LOGO_CID } from "@/lib/emails/theme";
import { prisma } from "@/lib/prisma";

const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: process.env.GMAIL_USER,
    pass: process.env.GMAIL_APP_PASSWORD,
  },
});

const LOGO_FILE = path.join(process.cwd(), "public", "images", "logo-email.png");
function logoAttachments(html: string) {
  if (!html.includes(`cid:${LOGO_CID}`)) return [];
  try {
    // read the bytes ourselves (no file path or URL for the mail server to resolve)
    return [{
      filename: "smartprep-station-logo.png",
      content: fs.readFileSync(LOGO_FILE),
      contentType: "image/png",
      cid: LOGO_CID,
      contentDisposition: "inline" as const,
    }];
  } catch (e) {
    console.error("Email logo missing, the text fallback will show instead:", e);
    return [];
  }
}

interface SendEmailParams {
  to: string;
  subject: string;
  html: string;
  template?: string;
}

export async function sendEmail({ to, subject, html, template }: SendEmailParams) {
  try {
    await transporter.sendMail({
      from: `"Smart Prep Station" <${process.env.GMAIL_USER}>`,
      to,
      subject,
      html,
      // the brand logo travels inside the email (cid), so it shows in every mail app, even on localhost
      attachments: logoAttachments(html),
    });

    await logEmail({ to, subject, template, status: "SENT" });

    return { success: true };
  } catch (error: any) {
    console.error("Email send failed:", error);

    await logEmail({
      to,
      subject,
      template,
      status: "FAILED",
      errorMessage: error.message || "Unknown error",
    });

    // Don't throw — email failure should never break the main operation
    return { success: false, error: error.message };
  }
}

async function logEmail({
  to,
  subject,
  template,
  status,
  errorMessage,
}: {
  to: string;
  subject: string;
  template?: string;
  status: "SENT" | "FAILED";
  errorMessage?: string;
}) {
  try {
   await prisma.emailLog.create({
      data: {
        to,
        subject,
        template: template || "general",
        status,
        errorMessage,
      },
    });
  } catch (err) {
    // If logging itself fails, just console.error — never throw
    console.error("Failed to write email log:", err);
  }
}
