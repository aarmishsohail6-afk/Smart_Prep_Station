import { NextRequest } from "next/server";
import crypto from "crypto";
import { prisma } from "@/lib/prisma";
import { successResponse, errorResponse } from "@/lib/api-response";

function hashOtp(email: string, otp: string): string {
  return crypto
    .createHash("sha256")
    .update(`${email.trim().toLowerCase()}:${otp.trim()}`)
    .digest("hex");
}

// Legacy token verification support
export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const token = searchParams.get("token");

    if (!token) {
      return errorResponse("Verification token is required", 400);
    }

    const verificationToken = await prisma.verificationToken.findFirst({
      where: { token },
    });

    if (!verificationToken) {
      return errorResponse("Invalid verification token", 400);
    }

    if (new Date() > new Date(verificationToken.expires)) {
      await prisma.verificationToken.delete({
        where: { token: verificationToken.token },
      });
      return errorResponse("Verification token has expired", 400);
    }

    const updatedUser = await prisma.user.update({
      where: { email: verificationToken.identifier },
      data: { emailVerified: new Date() },
    });

    await prisma.verificationToken.delete({
      where: { token: verificationToken.token },
    });

    const { sendWelcomeEmail } = await import("@/lib/email-templates");
    await sendWelcomeEmail(updatedUser.email, updatedUser.name || "Customer").catch(console.error);

    return successResponse({
      message: "Email verified successfully. You can now log in.",
    });
  } catch (error: any) {
    console.error("Verify email error:", error.message);
    return errorResponse(error.message || "Something went wrong.", 500);
  }
}

// Resend 6-digit OTP
export async function POST(req: NextRequest) {
  try {
    const { email } = await req.json();

    if (!email) return errorResponse("Email is required", 400);

    const normalizedEmail = email.trim().toLowerCase();
    const user = await prisma.user.findUnique({ where: { email: normalizedEmail } });

    if (!user) {
      return successResponse({
        message: "If this email exists, a verification code has been sent.",
      });
    }

    if (user.emailVerified) {
      return errorResponse("This email is already verified.", 400);
    }

    await prisma.verificationToken.deleteMany({
      where: { identifier: normalizedEmail },
    });

    const otp = crypto.randomInt(100000, 1000000).toString();
    const tokenHash = hashOtp(normalizedEmail, otp);
    const expires = new Date(Date.now() + 15 * 60 * 1000);

    await prisma.verificationToken.create({
      data: { identifier: normalizedEmail, token: tokenHash, expires },
    });

    const { sendVerificationEmail } = await import("@/lib/email-templates");
    await sendVerificationEmail({
      to: normalizedEmail,
      name: user.name || "there",
      otp,
    });

    return successResponse({
      message: "Verification code sent. Check your inbox.",
    });
  } catch (error: any) {
    return errorResponse(error.message || "Something went wrong.", 500);
  }
}

// Verify 6-digit OTP
export async function PUT(req: NextRequest) {
  try {
    const { email, otp } = await req.json();

    if (!email || !otp) {
      return errorResponse("Email and 6-digit code are required.", 400);
    }

    const cleanOtp = String(otp).trim();
    if (!/^\d{6}$/.test(cleanOtp)) {
      return errorResponse("Enter a valid 6-digit code.", 400);
    }

    const normalizedEmail = String(email).trim().toLowerCase();
    const tokenHash = hashOtp(normalizedEmail, cleanOtp);

    const verificationToken = await prisma.verificationToken.findFirst({
      where: {
        identifier: normalizedEmail,
        token: tokenHash,
      },
    });

    if (!verificationToken) {
      return errorResponse("Invalid verification code. Please check and try again.", 400);
    }

    if (new Date() > new Date(verificationToken.expires)) {
      await prisma.verificationToken.delete({
        where: { token: verificationToken.token },
      });
      return errorResponse("Code has expired. Request a new one.", 400);
    }

    const updatedUser = await prisma.user.update({
      where: { email: normalizedEmail },
      data: { emailVerified: new Date() },
    });

    await prisma.verificationToken.deleteMany({
      where: { identifier: normalizedEmail },
    });

    const { sendWelcomeEmail } = await import("@/lib/email-templates");
    await sendWelcomeEmail(updatedUser.email, updatedUser.name || "Customer").catch(console.error);

    return successResponse({
      message: "Email verified successfully.",
    });
  } catch (error: any) {
    console.error("OTP verify error:", error.message);
    return errorResponse(error.message || "Something went wrong.", 500);
  }
}
