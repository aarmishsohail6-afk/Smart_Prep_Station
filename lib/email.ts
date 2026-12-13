import nodemailer from "nodemailer";
import { prisma } from "@/lib/prisma";

const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: process.env.GMAIL_USER,
    pass: process.env.GMAIL_APP_PASSWORD,
  },
});

interface SendEmailParams {
  to: string;
  subject: string;
  html: string;
  template?: string;
}

export async function sendEmail({ to, subject, html, template }: SendEmailParams) {
  try {
    await transporter.sendMail({
      from: `"SmartPrep Station" <${process.env.GMAIL_USER}>`,
      to,
      subject,
      html,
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
