import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { successResponse, errorResponse } from "@/lib/api-response";
import { requireAdmin } from "@/lib/auth-helpers";
import cloudinary from "@/lib/cloudinary";

export async function DELETE(
  req: NextRequest,
  { params }: { params: { id: string; mediaId: string } }
) {
  const { error } = await requireAdmin();
  if (error) return error;

  const media = await prisma.productMedia.findFirst({
    where: { id: params.mediaId, productId: params.id },
  });
  if (!media) return errorResponse("Media not found", 404);

  // Delete from Cloudinary
  if (media.publicId) {
    await cloudinary.uploader.destroy(media.publicId, {
      resource_type:
        media.type === "MODEL_3D" ? "raw" : media.type === "VIDEO" ? "video" : "image",
    });
  }

  await prisma.productMedia.delete({ where: { id: params.mediaId } });

  // If deleted was main, set first remaining as main
  if (media.isMain) {
    const first = await prisma.productMedia.findFirst({
      where: { productId: params.id },
      orderBy: { sortOrder: "asc" },
    });
    if (first) {
      await prisma.productMedia.update({
        where: { id: first.id },
        data: { isMain: true },
      });
    }
  }

  return successResponse({ message: "Media deleted successfully." });
}

export async function PATCH(
  req: NextRequest,
  { params }: { params: { id: string; mediaId: string } }
) {
  const { error } = await requireAdmin();
  if (error) return error;

  const media = await prisma.productMedia.findFirst({
    where: { id: params.mediaId, productId: params.id },
  });
  if (!media) return errorResponse("Media not found", 404);

  // Unset all, then set this one as main
  await prisma.productMedia.updateMany({
    where: { productId: params.id },
    data: { isMain: false },
  });

  await prisma.productMedia.update({
    where: { id: params.mediaId },
    data: { isMain: true },
  });

  return successResponse({ message: "Main image updated." });
}
