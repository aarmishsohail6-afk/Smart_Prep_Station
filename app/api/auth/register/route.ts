import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { successResponse, errorResponse } from "@/lib/api-response";
import { registerSchema } from "@/lib/validations/auth";
import { sendVerificationEmail } from "@/lib/email-templates";
import bcrypt from "bcryptjs";
import crypto from "crypto";

const rateLimitMap = new Map<string, { count: number; resetTime: number }>();

function checkRateLimit(ip: string): boolean {
  const now = Date.now();
  const limit = rateLimitMap.get(ip);
  if (!limit || now > limit.resetTime) {
    rateLimitMap.set(ip, { count: 1, resetTime: now + 60 * 60 * 1000 });
    return true;
  }
  if (limit.count >= 5) return false;
  limit.count++;
  return true;
}

export async function POST(req: NextRequest) {
  console.log("Register route hit");
  try {
    const ip =
      req.headers.get("x-forwarded-for") ||
      req.headers.get("x-real-ip") ||
      "unknown";

    if (!checkRateLimit(ip)) {
      return errorResponse("Too many registration attempts. Please try again later.", 429);
    }

    const body = await req.json();
    console.log("Body received:", body.email);

    const result = registerSchema.safeParse(body);
    if (!result.success) {
      return errorResponse(result.error.issues[0].message, 400);
    }

    const { name, password, phone } = result.data;
    const email = result.data.email.trim().toLowerCase();

    const existingUser = await prisma.user.findUnique({ where: { email } });
    if (existingUser && existingUser.emailVerified) {
      return errorResponse("An account with this email already exists.", 409);
    }

    const hashedPassword = await bcrypt.hash(password, 12);

    const user = existingUser
      ? await prisma.user.update({
          where: { id: existingUser.id },
          data: {
            name,
            password: hashedPassword,
            phone,
          },
        })
      : await prisma.user.create({
          data: {
            name,
            email,
            password: hashedPassword,
            phone,
            role: "CUSTOMER",
          },
        });

    console.log("User created:", user.id);

    await prisma.verificationToken.deleteMany({
      where: { identifier: email.toLowerCase() },
    });

    const otp = crypto.randomInt(100000, 1000000).toString();
    const tokenHash = crypto
      .createHash("sha256")
      .update(`${email.toLowerCase()}:${otp}`)
      .digest("hex");
    const expires = new Date(Date.now() + 15 * 60 * 1000);

    try {
      await prisma.verificationToken.create({
        data: {
          identifier: email.toLowerCase(),
          token: tokenHash,
          expires,
        },
      });
    } catch (tokenError: any) {
      console.error("Token save FAILED:", tokenError.message, tokenError.code);
      throw tokenError;
    }

    await sendVerificationEmail({
      to: email,
      name: name || "there",
      otp,
    });

    return successResponse(
      {
        message: "Account created successfully. Please check your email to verify your account.",
        email,
      },
      201
    );
  } catch (error: any) {
    console.error("Registration error:", error.message, error.code);
    return errorResponse(error.message || "Something went wrong.", 500);
  }
}
