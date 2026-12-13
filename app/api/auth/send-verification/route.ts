import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { successResponse, errorResponse } from "@/lib/api-response";
import { sendVerificationEmail } from "@/lib/email-templates";
import crypto from "crypto";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { email } = body;

    if (!email) {
      return errorResponse("Email is required", 400);
    }

    const user = await prisma.user.findUnique({
      where: { email },
    });

    if (!user) {
      // Return success anyway to prevent email enumeration
      return successResponse({
        message: "If this email exists, a verification link has been sent.",
      });
    }

    if (user.emailVerified) {
      return errorResponse("This email is already verified.", 400);
    }

    await prisma.verificationToken.deleteMany({
      where: { identifier: email.toLowerCase() },
    });

    const otp = crypto.randomInt(100000, 1000000).toString();
    const tokenHash = crypto
      .createHash("sha256")
      .update(`${email.toLowerCase()}:${otp}`)
      .digest("hex");
    const expires = new Date(Date.now() + 15 * 60 * 1000);

    await prisma.verificationToken.create({
      data: {
        identifier: email.toLowerCase(),
        token: tokenHash,
        expires,
      },
    });

    await sendVerificationEmail({
      to: email,
      name: user.name || "there",
      otp,
    });

    return successResponse({
      message: "Verification email sent. Please check your inbox.",
    });
  } catch (error) {
    console.error("Send verification error:", error);
    return errorResponse("Something went wrong. Please try again.", 500);
  }
}
