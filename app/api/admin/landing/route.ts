import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { successResponse, errorResponse } from "@/lib/api-response";
import { requireAdmin } from "@/lib/auth-helpers";
import { logAdminAction } from "@/lib/activity-log";
import { invalidateCache, CACHE_TAGS } from "@/lib/db-cache";
import { DEFAULT_LANDING, LANDING_SETTING_KEY, sanitizeLanding } from "@/lib/landing-config";

export const dynamic = "force-dynamic";

// GET -> the saved layout (or the default) + whether it is custom
export async function GET() {
  const { error } = await requireAdmin();
  if (error) return error;
  const row = await prisma.siteSettings.findUnique({ where: { key: LANDING_SETTING_KEY } });
  return successResponse({ custom: !!row, config: row ? sanitizeLanding(row.value) : DEFAULT_LANDING, defaults: DEFAULT_LANDING });
}

// PUT { config } -> validate + save
export async function PUT(req: NextRequest) {
  const { session, error } = await requireAdmin();
  if (error) return error;
  try {
    const body = await req.json();
    const config = sanitizeLanding(body?.config);
    await prisma.siteSettings.upsert({
      where: { key: LANDING_SETTING_KEY },
      update: { value: config as any },
      create: { key: LANDING_SETTING_KEY, value: config as any },
    });
    invalidateCache([CACHE_TAGS.SETTINGS]);
    await logAdminAction({ adminId: session!.user.id, action: "UPDATE", entity: "LandingPage", after: { hero: config.hero.books.length, shelves: config.shelves.shelves.length, testimonials: config.testimonials.length } });
    return successResponse({ config, message: "Landing page saved." });
  } catch (e: any) {
    return errorResponse(e.message || "Save failed", 500);
  }
}

// DELETE -> back to the built-in layout
export async function DELETE() {
  const { session, error } = await requireAdmin();
  if (error) return error;
  await prisma.siteSettings.deleteMany({ where: { key: LANDING_SETTING_KEY } });
  invalidateCache([CACHE_TAGS.SETTINGS]);
  await logAdminAction({ adminId: session!.user.id, action: "DELETE", entity: "LandingPage" });
  return successResponse({ config: DEFAULT_LANDING, message: "Restored the default landing page." });
}
