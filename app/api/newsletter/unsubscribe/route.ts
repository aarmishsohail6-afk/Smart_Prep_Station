import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { successResponse, errorResponse } from "@/lib/api-response";
import { z } from "zod";

const schema = z.object({
  token: z.string().optional(),
  email: z.string().email().optional(),
});

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const result = schema.safeParse(body);

    if (!result.success) {
      return errorResponse("Invalid request", 400);
    }

    const { token, email } = result.data;

    if (!token && !email) {
      return errorResponse("Token or email is required", 400);
    }

    const where = token ? { unsubscribeToken: token } : { email: email! };

    const subscriber = await prisma.newsletterSubscriber.findFirst({ where });

    if (!subscriber) {
      return errorResponse("Subscriber not found", 404);
    }

    if (!subscriber.isActive) {
      return successResponse({ message: "Already unsubscribed." });
    }

    await prisma.newsletterSubscriber.update({
      where: { id: subscriber.id },
      data: { isActive: false },
    });

    return successResponse({ message: "You have been unsubscribed successfully." });
  } catch (error: any) {
    return errorResponse(error.message, 500);
  }
}

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const token = searchParams.get("token");

  if (!token) {
    return errorResponse("Token is required", 400);
  }

  const subscriber = await prisma.newsletterSubscriber.findFirst({
    where: { unsubscribeToken: token },
  });

  if (!subscriber) {
    return errorResponse("Invalid unsubscribe token", 404);
  }

  await prisma.newsletterSubscriber.update({
    where: { id: subscriber.id },
    data: { isActive: false },
  });

  return successResponse({ message: "Unsubscribed successfully." });
}
