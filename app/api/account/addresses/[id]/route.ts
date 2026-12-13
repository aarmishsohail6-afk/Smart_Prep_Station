import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { successResponse, errorResponse } from "@/lib/api-response";
import { requireAuth } from "@/lib/auth-helpers";
import { addressSchema } from "@/lib/validations/user";

export async function PATCH(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  const { session, error } = await requireAuth();
  if (error) return error;

  const address = await prisma.address.findFirst({
    where: { id: params.id, userId: session!.user.id },
  });

  if (!address) return errorResponse("Address not found", 404);

  const body = await req.json();
  const result = addressSchema.safeParse(body);
  if (!result.success) {
    return errorResponse(result.error.is[0].message, 400);
  }

  if (result.data.isDefault) {
    await prisma.address.updateMany({
      where: { userId: session!.user.id },
      data: { isDefault: false },
    });
  }

  const updated = await prisma.address.update({
    where: { id: params.id },
    data: result.data,
  });

  return successResponse(updated);
}

export async function DELETE(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  const { session, error } = await requireAuth();
  if (error) return error;

  const address = await prisma.address.findFirst({
    where: { id: params.id, userId: session!.user.id },
  });

  if (!address) return errorResponse("Address not found", 404);

  await prisma.address.delete({ where: { id: params.id } });

  return successResponse({ message: "Address deleted successfully." });
}
