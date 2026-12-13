import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { successResponse, errorResponse } from "@/lib/api-response";
import { z } from "zod";
import { sendEmail } from "@/lib/email";
import crypto from "crypto";
import { rateLimit } from "@/lib/rate-limit";

const schema = z.object({
  email: z.string().email("Invalid email address"),
  name: z.string().optional(),
});

export async function POST(req: NextRequest) {
  const limited = rateLimit(req, 5, 60_000);
  if (limited) return limited;

  try {
    const body = await req.json();
    const result = schema.safeParse(body);

    if (!result.success) {
      return errorResponse(result.error.errors[0].message, 400);
    }

    const { email, name } = result.data;

    const existing = await prisma.newsletterSubscriber.findUnique({
      where: { email },
    });

    if (existing) {
      if (existing.isActive) {
        return errorResponse("This email is already subscribed.", 409);
      }
      // Re-subscribe
      await prisma.newsletterSubscriber.update({
        where: { email },
        data: { isActive: true, name: name || existing.name },
      });
      return successResponse({ message: "Welcome back! You are subscribed again." });
    }

    const unsubscribeToken = crypto.randomBytes(32).toString("hex");

    await prisma.newsletterSubscriber.create({
      data: { email, name, unsubscribeToken },
    });

    // Send welcome email (fire and forget)
    const { sendNewsletterWelcomeEmail } = await import("@/lib/email-templates");
    const unsubscribeUrl = `${process.env.NEXTAUTH_URL}/newsletter/unsubscribe?token=${unsubscribeToken}`;

    await sendNewsletterWelcomeEmail({ to: email, name: name || "there", unsubscribeUrl }).catch((err: any) => 
      console.error("Newsletter welcome email failed:", err)
    );

    return successResponse({ message: "Successfully subscribed!" }, 201);
  } catch (error: any) {
    return errorResponse(error.message || "Something went wrong.", 500);
  }
}
