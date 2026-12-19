import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { successResponse, errorResponse } from "@/lib/api-response";
import { requireAdmin } from "@/lib/auth-helpers";
import { logAdminAction } from "@/lib/activity-log";
import { invalidateCache, CACHE_TAGS } from "@/lib/db-cache";
import {
  DEFAULT_KARACHI_AREAS,
  DELIVERY_AREAS_SETTING_KEY,
  areasToCsv,
  parseDeliveryAreasCsv,
} from "@/lib/delivery-areas";
import { getCustomDeliveryAreas } from "@/lib/delivery-areas-server";

const MAX_BYTES = 1024 * 1024; // 1 MB

// GET            -> status + current areas (JSON)
// GET ?format=csv -> download the list currently in use as a CSV (handy as a template)
export async function GET(req: NextRequest) {
  const { error } = await requireAdmin();
  if (error) return error;

  const custom = await getCustomDeliveryAreas();
  const areas = custom ? custom.areas : DEFAULT_KARACHI_AREAS;

  if (new URL(req.url).searchParams.get("format") === "csv") {
    return new Response("\uFEFF" + areasToCsv(areas), {
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": `attachment; filename="delivery-areas.csv"`,
      },
    });
  }

  return successResponse({
    source: custom ? "custom" : "default",
    fileName: custom?.fileName ?? null,
    updatedAt: custom?.updatedAt ?? null,
    count: areas.length,
    areas,
  });
}

// POST multipart/form-data with a "file" field (or a raw text/csv body).
export async function POST(req: NextRequest) {
  const { session, error } = await requireAdmin();
  if (error) return error;

  try {
    let text = "";
    let fileName = "delivery-areas.csv";

    const contentType = req.headers.get("content-type") || "";
    if (contentType.includes("multipart/form-data")) {
      const form = await req.formData();
      const file = form.get("file");
      if (!file || typeof file === "string") return errorResponse("Please choose a .csv file.", 400);
      if (file.size > MAX_BYTES) return errorResponse("File is too large (max 1 MB).", 400);
      fileName = file.name || fileName;
      if (!/\.csv$/i.test(fileName) && !/csv|excel|text\/plain/i.test(file.type)) {
        return errorResponse("Only .csv files are supported.", 400);
      }
      text = await file.text();
    } else {
      text = await req.text();
      if (text.length > MAX_BYTES) return errorResponse("File is too large (max 1 MB).", 400);
    }

    const { areas, errors, warnings } = parseDeliveryAreasCsv(text);
    if (errors.length > 0) {
      return errorResponse(`Could not import the file. ${errors.slice(0, 5).join(" ")}`, 400, {
        errors: errors.slice(0, 20),
        totalErrors: errors.length,
      });
    }

    const value = { areas, fileName, updatedAt: new Date().toISOString() };
    await prisma.siteSettings.upsert({
      where: { key: DELIVERY_AREAS_SETTING_KEY },
      update: { value: value as any },
      create: { key: DELIVERY_AREAS_SETTING_KEY, value: value as any },
    });
    invalidateCache([CACHE_TAGS.SETTINGS]);

    await logAdminAction({
      adminId: session!.user.id,
      action: "UPDATE",
      entity: "DeliveryAreas",
      after: { fileName, count: areas.length },
    });

    return successResponse({
      message: `Imported ${areas.length} delivery areas.`,
      count: areas.length,
      fileName,
      warnings: warnings.slice(0, 20),
    });
  } catch (e: any) {
    return errorResponse(e.message || "Upload failed", 500);
  }
}

// DELETE -> remove the uploaded list and go back to the built-in default.
export async function DELETE() {
  const { session, error } = await requireAdmin();
  if (error) return error;

  try {
    await prisma.siteSettings.deleteMany({ where: { key: DELIVERY_AREAS_SETTING_KEY } });
    invalidateCache([CACHE_TAGS.SETTINGS]);
    await logAdminAction({
      adminId: session!.user.id,
      action: "DELETE",
      entity: "DeliveryAreas",
    });
    return successResponse({ message: "Restored the default delivery areas." });
  } catch (e: any) {
    return errorResponse(e.message || "Reset failed", 500);
  }
}
