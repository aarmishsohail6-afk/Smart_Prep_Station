import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { successResponse, errorResponse } from "@/lib/api-response";
import { requireAdmin } from "@/lib/auth-helpers";

export async function GET(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  const { error } = await requireAdmin();
  if (error) return error;

  const variantGroups = await prisma.variantGroup.findMany({
    where: { productId: params.id },
    include: { options: true },
  });

  const variants = await prisma.productVariant.findMany({
    where: { productId: params.id },
    include: { options: true },
  });

  return successResponse({ variantGroups, variants });
}

export async function POST(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  const { error } = await requireAdmin();
  if (error) return error;

  const { name, type, options } = await req.json();

  if (!name) return errorResponse("Group name is required", 400);

  const group = await prisma.variantGroup.create({
    data: {
      productId: params.id,
      name,
      type: type || "PREDEFINED",
      options: {
        create: options?.map((o: any) => ({
          value: o.value,
          colorHex: o.colorHex,
        })) || [],
      },
    },
    include: { options: true },
  });

  return successResponse(group, 201);
}

export async function PUT(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  const { error } = await requireAdmin();
  if (error) return error;

  const { groups } = await req.json();
  // groups: Array<{ id?: string, name: string, type: string, options: { id?: string, value: string, colorHex?: string, imageUrl?: string }[] }>

  const productId = params.id;

  const savedGroups = await prisma.$transaction(async (tx) => {
    const result = [];
    for (const group of groups) {
      if (group.id) {
        // Update group name
        await tx.variantGroup.update({
          where: { id: group.id },
          data: { name: group.name, type: group.type || 'PREDEFINED' },
        });
        // Upsert options
        for (const opt of group.options) {
          if (opt.id) {
            await tx.variantOption.update({
              where: { id: opt.id },
              data: { value: opt.value, colorHex: opt.colorHex || null, imageUrl: opt.imageUrl || null },
            });
          } else {
            await tx.variantOption.create({
              data: { groupId: group.id, value: opt.value, colorHex: opt.colorHex || null, imageUrl: opt.imageUrl || null },
            });
          }
        }
        const updated = await tx.variantGroup.findUnique({
          where: { id: group.id },
          include: { options: true },
        });
        result.push(updated);
      } else {
        // Create new group with options
        const created = await tx.variantGroup.create({
          data: {
            productId,
            name: group.name,
            type: group.type || 'PREDEFINED',
            options: {
              create: group.options.map((o: any) => ({
                value: o.value,
                colorHex: o.colorHex || null,
                imageUrl: o.imageUrl || null,
              })),
            },
          },
          include: { options: true },
        });
        result.push(created);
      }
    }
    return result;
  }, {
    maxWait: 10000,
    timeout: 30000,
  });

  return successResponse(savedGroups);
}

export async function DELETE(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  const { error } = await requireAdmin();
  if (error) return error;

  const { groupId } = await req.json();

  await prisma.variantGroup.delete({ where: { id: groupId } });

  return successResponse({ message: "Variant group deleted." });
}
