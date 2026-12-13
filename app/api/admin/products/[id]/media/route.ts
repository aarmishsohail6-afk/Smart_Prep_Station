import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { successResponse, errorResponse } from "@/lib/api-response";
import { requireAdmin } from "@/lib/auth-helpers";
import cloudinary from "@/lib/cloudinary";
import { invalidateCache, CACHE_TAGS } from "@/lib/db-cache";

export async function POST(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  const { error } = await requireAdmin();
  if (error) return error;

  const product = await prisma.product.findUnique({
    where: { id: params.id },
  });
  if (!product) return errorResponse("Product not found", 404);

  const data = await req.formData();
  const file = data.get("file") as File;
  const isMain = data.get("isMain") === "true";
  const alt = (data.get("alt") as string) || product.name;
  const variantOptionId = (data.get("variantOptionId") as string) || null;

  if (!file) return errorResponse("No file provided", 400);

  const bytes = await file.arrayBuffer();
  const buffer = Buffer.from(bytes);
  // 3D models (GLB / GLTF / USDZ) are stored as raw files; browsers often send no MIME type for them.
  const isModel = /\.(glb|gltf|usdz)$/i.test(file.name) || file.type.startsWith("model/");
  const mime = isModel ? "application/octet-stream" : file.type;
  const base64 = `data:${mime};base64,${buffer.toString("base64")}`;

  const uploaded = await cloudinary.uploader.upload(base64, {
    folder: `SmartPrep Station/products/${params.id}`,
    resource_type: isModel ? "raw" : "auto",
    ...(isModel ? { public_id: `${Date.now()}-${file.name.replace(/[^a-zA-Z0-9._-]/g, "_")}` } : {}),
  });

  const maxMedia = await prisma.productMedia.findFirst({
    where: { productId: params.id },
    orderBy: { sortOrder: "desc" },
  });

  const sortOrder = maxMedia ? maxMedia.sortOrder + 1 : 0;

  // The main (card) picture must be an image, never a 3D model.
  const hasMain = await prisma.productMedia.findFirst({
    where: { productId: params.id, isMain: true },
  });
  const makeMain = !isModel && (isMain || !hasMain);

  if (makeMain) {
    await prisma.productMedia.updateMany({
      where: { productId: params.id },
      data: { isMain: false },
    });
  }

  const media = await prisma.productMedia.create({
    data: {
      productId: params.id,
      url: uploaded.secure_url,
      publicId: uploaded.public_id,
      type: isModel ? "MODEL_3D" : file.type.startsWith("video") ? "VIDEO" : "IMAGE",
      alt,
      sortOrder,
      isMain: makeMain,
      // Link to variant option if provided
      ...(variantOptionId ? { variantOptionId } : {}),
    },
  });

  // If this is a variant option image, store the media reference on the option
  if (variantOptionId) {
    await prisma.variantOption.update({
      where: { id: variantOptionId },
      data: {
        imageUrl: uploaded.secure_url,
        imageMediaId: media.id,
      },
    }).catch(() => {
      // If schema doesn't have imageUrl yet, silently skip —
      // the media record still exists and is linked via variantOptionId
    });
  }

  invalidateCache([CACHE_TAGS.PRODUCTS]);
  return successResponse(media, 201);
}

export async function PUT(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  const { error } = await requireAdmin();
  if (error) return error;

  const { mediaIds } = await req.json();

  if (!Array.isArray(mediaIds)) {
    return errorResponse("mediaIds must be an array", 400);
  }

  await Promise.all(
    mediaIds.map((id: string, index: number) =>
      prisma.productMedia.update({
        where: { id },
        data: { sortOrder: index },
      })
    )
  );

  invalidateCache([CACHE_TAGS.PRODUCTS]);
  return successResponse({ message: "Media order updated." });
}

export async function DELETE(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  const { error } = await requireAdmin();
  if (error) return error;

  const { mediaIds } = await req.json();

  if (!Array.isArray(mediaIds) || mediaIds.length === 0) {
    return errorResponse("mediaIds must be a non-empty array", 400);
  }

  // Fetch records so we can delete from Cloudinary too
  const records = await prisma.productMedia.findMany({
    where: { id: { in: mediaIds }, productId: params.id },
  });

  // Delete from Cloudinary
  await Promise.allSettled(
    records.map((r) =>
      cloudinary.uploader.destroy(r.publicId, {
        resource_type: r.type === "VIDEO" ? "video" : "image",
      })
    )
  );

  await prisma.productMedia.deleteMany({
    where: { id: { in: mediaIds }, productId: params.id },
  });

  invalidateCache([CACHE_TAGS.PRODUCTS]);
  return successResponse({ message: "Media deleted." });
}
