import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { successResponse, errorResponse } from "@/lib/api-response";

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const token = searchParams.get("token");

    if (!token) {
      return errorResponse("Verification token is required", 400);
    }

    // Find the token
    const verificationToken = await prisma.verificationToken.findFirst({
      where: { token },
    });

    if (!verificationToken) {
      return errorResponse("Invalid verification token", 400);
    }

    // Check if expired
    const now = new Date();
    const expires = new Date(verificationToken.expires);

    console.log("Now:", now);
    console.log("Expires:", expires);
    console.log("Is expired:", now > expires);

    if (now > expires) {
      await prisma.verificationToken.delete({
        where: { token: verificationToken.token },
      });
      return errorResponse("Verification token has expired", 400);
    }

    // Mark user as verified
    const updatedUser = await prisma.user.update({
      where: { email: verificationToken.identifier },
      data: { emailVerified: new Date() },
    });

    console.log("Updated user:", updatedUser.email);

    // Delete the used token
    await prisma.verificationToken.delete({
      where: { token: verificationToken.token },
    });

    return successResponse({
      message: "Email verified successfully. You can now log in.",
    });
  } catch (error: any) {
    console.error("Verify email error:", error.message);
    return errorResponse(error.message || "Something went wrong.", 500);
  }
}
