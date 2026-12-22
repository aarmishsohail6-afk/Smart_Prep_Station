import { NextRequest } from "next/server";
import cloudinary from "@/lib/cloudinary";
import { successResponse, errorResponse } from "@/lib/api-response";
import { requireAdmin } from "@/lib/auth-helpers";

export const dynamic = "force-dynamic";

const MODEL_MAX = 20 * 1024 * 1024;
const IMAGE_MAX = 8 * 1024 * 1024;

// Admin-only upload for the landing page: a 3D model (.glb) or a cover image. Returns the public URL.
export async function POST(req: NextRequest) {
  const { error } = await requireAdmin();
  if (error) return error;
  try {
    const form = await req.formData();
    const file = form.get("file");
    if (!file || typeof file === "string") return errorResponse("No file provided", 400);
    const isModel = /\.glb$/i.test(file.name);
    const isImage = /^image\/(jpe?g|png|webp)$/i.test(file.type);
    if (!isModel && !isImage) return errorResponse("Upload a .glb model or a JPG/PNG/WebP image.", 400);
    if (file.size > (isModel ? MODEL_MAX : IMAGE_MAX)) return errorResponse(`File too large (max ${isModel ? 20 : 8} MB).`, 400);

    const buffer = Buffer.from(await file.arrayBuffer());
    const result: any = await new Promise((resolve, reject) => {
      cloudinary.uploader
        .upload_stream(
          { folder: "SmartPrep Station/landing", resource_type: isModel ? "raw" : "image", ...(isModel ? { public_id: `model-${Date.now()}.glb` } : {}) },
          (err, res) => (err ? reject(err) : resolve(res))
        )
        .end(buffer);
    });
    return successResponse({ url: result.secure_url as string });
  } catch (e: any) {
    console.error("Landing upload error:", e);
    return errorResponse(e?.message || "Upload failed", 500);
  }
}
