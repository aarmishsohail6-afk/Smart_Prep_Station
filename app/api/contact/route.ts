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
<body style="margin:0;background:#f3ede3;padding:32px 12px;font-family:Inter,-apple-system,'Segoe UI',Helvetica,Arial,sans-serif;">
  <div style="max-width:600px;margin:0 auto;background:#fbf8f1;border:1px solid #e4dccd;border-radius:26px;overflow:hidden;">
    <div style="padding:30px 24px 24px;text-align:center;border-bottom:1px solid #e4dccd;">
      <img src="cid:sps-logo" alt="Smart Prep Station" width="190" style="display:block;margin:0 auto;width:190px;max-width:100%;height:auto;border:0;font-family:Newsreader,Georgia,serif;font-size:21px;line-height:55px;letter-spacing:-0.02em;color:#2a2521;text-align:center;">
      <p style="margin:16px 0 0;color:#9c4a2f;font-size:11px;letter-spacing:0.2em;text-transform:uppercase;font-weight:500;">New contact form submission</p>
    </div>
    <div style="padding:32px 28px;color:#2a2521;font-size:15px;line-height:1.6;">
      <p style="margin:0 0 8px;"><strong style="color:#7b7166;font-weight:500;font-size:12px;letter-spacing:0.12em;text-transform:uppercase;">Name</strong><br>${name}</p>
      <p style="margin:0 0 8px;"><strong style="color:#7b7166;font-weight:500;font-size:12px;letter-spacing:0.12em;text-transform:uppercase;">Email</strong><br>${email}</p>
      <p style="margin:0 0 8px;"><strong style="color:#7b7166;font-weight:500;font-size:12px;letter-spacing:0.12em;text-transform:uppercase;">Subject</strong><br>${subject}</p>
      <p style="margin:18px 0 8px;"><strong style="color:#7b7166;font-weight:500;font-size:12px;letter-spacing:0.12em;text-transform:uppercase;">Message</strong></p>
      <div style="padding:16px 18px;background:#f3ede3;border-radius:18px;">
        <p style="margin:0;white-space:pre-wrap;">${message}</p>
      </div>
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
