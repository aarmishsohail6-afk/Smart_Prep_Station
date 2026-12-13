import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { successResponse, errorResponse } from "@/lib/api-response";
import { requireAuth } from "@/lib/auth-helpers";
import { addressSchema } from "@/lib/validations/user";

export async function GET() {
  const { session, error } = await requireAuth();
  if (error) return error;

  const addresses = await prisma.address.findMany({
    where: { userId: session!.user.id },
    orderBy: [{ isDefault: "desc" }, { id: "desc" }],
  });

  return successResponse(addresses);
}

export async function POST(req: NextRequest) {
  const { session, error } = await requireAuth();
  if (error) return error;

  const body = await req.json();
  const result = addressSchema.safeParse(body);
  if (!result.success) {
    return errorResponse(result.error.issues[0].message, 400);
  }

  // If new address is default, unset others
  if (result.data.isDefault) {
    await prisma.address.updateMany({
      where: { userId: session!.user.id },
      data: { isDefault: false },
    });
  }

  const address = await prisma.address.create({
    data: {
      ...result.data,
      userId: session!.user.id,
    },
  });

  return successResponse(address, 201);
}
