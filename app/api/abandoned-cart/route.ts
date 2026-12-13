import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { successResponse, errorResponse } from "@/lib/api-response";
import { auth } from "@/lib/auth";

export async function POST(req: NextRequest) {
  try {
    const session = await auth();
    const { email, items, totalValue } = await req.json();

    if (!email || !items || items.length === 0) {
      return successResponse({ message: "Nothing to track" });
    }

    const existing = await prisma.abandonedCart.findFirst({
      where: {
        email,
        recoveredAt: null,
      },
    });

    if (existing) {
      await prisma.abandonedCart.update({
        where: { id: existing.id },
        data: {
          items: JSON.stringify(items),
          totalValue,
          updatedAt: new Date(),
          userId: session?.user?.id || existing.userId,
        },
      });
    } else {
      await prisma.abandonedCart.create({
        data: {
          userId: session?.user?.id || null,
          email,
          items: JSON.stringify(items),
          totalValue,
        },
      });
    }

    return successResponse({ message: "Abandoned cart tracked" });
  } catch (error: any) {
    return errorResponse(error.message, 500);
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const { email } = await req.json();
    if (!email) return successResponse({ message: "No email" });

    await prisma.abandonedCart.updateMany({
      where: { email, recoveredAt: null },
      data: { recoveredAt: new Date() },
    });

    return successResponse({ message: "Marked as recovered" });
  } catch (error: any) {
    return errorResponse(error.message, 500);
  }
}
