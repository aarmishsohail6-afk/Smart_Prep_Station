import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { successResponse, errorResponse } from "@/lib/api-response";
import { sendPasswordResetEmail } from "@/lib/email-templates";
import { forgotPasswordSchema } from "@/lib/validations/auth";
import crypto from "crypto";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();

    const result = forgotPasswordSchema.safeParse(body);
    if (!result.success) {
      return errorResponse(result.error.issues[0].message, 400);
    }

    const { email } = result.data;

    // Always return 200 to prevent email enumeration
    const user = await prisma.user.findUnique({ where: { email } });

    if (user) {
      // Delete any existing reset tokens
      await prisma.passwordReset.deleteMany({
        where: { email },
      });

      // Generate reset token
      const token = crypto.randomBytes(32).toString("hex");
      const expiresAt = new Date(Date.now() + 60 * 60 * 1000); // 1 hour

      await prisma.passwordReset.create({
        data: {
          email,
          token,
          expiresAt,
        },
      });

      // Send reset email
      await sendPasswordResetEmail({
  to: email,
  name: user.name || "there",
  resetUrl: `${process.env.NEXTAUTH_URL}/reset-password?token=${token}`,
});
    }

    return successResponse({
      message:
        "If an account with that email exists, we've sent a password reset link.",
    });
  } catch (error: any) {
    console.error("Forgot password error:", error);
    return errorResponse("Something went wrong. Please try again.", 500);
  }
}
