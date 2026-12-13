import { NextRequest } from "next/server";
import { successResponse, errorResponse } from "@/lib/api-response";
import { sendEmail } from "@/lib/email";
import { z } from "zod";

const contactSchema = z.object({
  name: z.string().min(2, "Name is required"),
  email: z.string().email("Invalid email address"),
  subject: z.string().min(2, "Subject is required"),
  message: z.string().min(10, "Message must be at least 10 characters"),
});

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const result = contactSchema.safeParse(body);

    if (!result.success) {
      return errorResponse(result.error.issues[0]?.message ?? "Invalid form data.", 400);
    }

    const { name, email, subject, message } = result.data;

    const adminEmail = process.env.TEST_EMAIL || "aarmishsohail6@gmail.com";

    await sendEmail({
      to: adminEmail,
      subject: `New Contact Form: ${subject}`,
      html: `<!DOCTYPE html>
<html>
<body style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
  <div style="background: #000; padding: 24px; text-align: center;">
    <h1 style="color: #4ADE80; margin: 0; font-size: 24px;">SPS</h1>
    <p style="color: #999; margin: 4px 0 0;">New Contact Form Submission</p>
  </div>
  <div style="padding: 32px; background: #fff;">
    <p><strong>Name:</strong> ${name}</p>
    <p><strong>Email:</strong> ${email}</p>
    <p><strong>Subject:</strong> ${subject}</p>
    <p><strong>Message:</strong></p>
    <div style="padding: 16px; background: #f9f9f9; border-radius: 8px;">
      <p style="margin: 0; white-space: pre-wrap;">${message}</p>
    </div>
  </div>
</body>
</html>`,
    });

    return successResponse({
      message: "Your message has been sent successfully. We'll get back to you soon!",
    });
  } catch (error: any) {
    console.error("Contact form error:", error);
    return errorResponse("Something went wrong. Please try again.", 500);
  }
}
