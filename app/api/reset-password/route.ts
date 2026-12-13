import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { successResponse, errorResponse } from "@/lib/api-response";
import { resetPasswordSchema } from "@/lib/validations/auth";
import bcrypt from "bcryptjs";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();

    const result = resetPasswordSchema.safeParse(body);
    if (!result.success) {
      return errorResponse(result.error.issues[0].message, 400);
    }

    const { token, password } = result.data;

    // Find the reset token
    const resetToken = await prisma.passwordReset.findUnique({
      where: { token },
    });

    if (!resetToken) {
      return errorResponse("Invalid or expired reset token.", 400);
    }

    if (resetToken.used) {
      return errorResponse("This reset link has already been used.", 400);
    }

    if (new Date() > resetToken.expiresAt) {
      return errorResponse(
        "This reset link has expired. Please request a new one.",
        400
      );
    }

    // Hash new password
    const hashedPassword = await bcrypt.hash(password, 12);

    // Update user password
    await prisma.user.update({
      where: { email: resetToken.email },
      data: { password: hashedPassword },
    });

    // Mark token as used
    await prisma.passwordReset.update({
      where: { token },
      data: { used: true },
    });

    // Invalidate all sessions by deleting them
    const user = await prisma.user.findUnique({
      where: { email: resetToken.email },
    });

    if (user) {
      await prisma.session.deleteMany({
        where: { userId: user.id },
      });
    }

    return successResponse({
      message:
        "Password reset successfully. You can now log in with your new password.",
    });
  } catch (error: any) {
    console.error("Reset password error:", error);
    return errorResponse("Something went wrong. Please try again.", 500);
  }
}
