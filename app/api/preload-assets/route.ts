import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getLandingConfig } from "@/lib/landing-config-server";

// The dynamic part of the preload list: product media (images + 3D models), variant art, category
// images and whatever the admin placed on the landing page. Only public, active catalogue data.
export const revalidate = 300;

const FILE = /\.(glb|gltf|jpe?g|png|webp|avif|svg)(\?|#|$)/i;

function walk(v: unknown, out: Set<string>, depth = 0) {
  if (depth > 8 || v == null) return;
  if (typeof v === "string") { if (FILE.test(v) && (v.startsWith("/") || v.startsWith("http"))) out.add(v); return; }
  if (Array.isArray(v)) { v.forEach((x) => walk(x, out, depth + 1)); return; }
  if (typeof v === "object") Object.values(v as object).forEach((x) => walk(x, out, depth + 1));
}

export async function GET() {
  const urls = new Set<string>();
  try {
    const products = await prisma.product.findMany({
      where: { isActive: true },
      select: {
        media: { select: { url: true }, orderBy: { sortOrder: "asc" } },
        variants: { select: { image: true } },
        variantGroups: { select: { options: { select: { imageUrl: true } } } },
      },
      take: 300,
    });
    for (const p of products) {
      p.media.forEach((m) => m.url && urls.add(m.url));
      p.variants.forEach((v) => v.image && urls.add(v.image));
      p.variantGroups.forEach((g) => g.options.forEach((o) => o.imageUrl && urls.add(o.imageUrl)));
    }
    const cats = await prisma.category.findMany({ select: { image: true } });
    cats.forEach((c) => c.image && urls.add(c.image));
  } catch {}
  try { walk(await getLandingConfig(), urls); } catch {}
  const list = [...urls].filter((u) => FILE.test(u)).slice(0, 600);
  return NextResponse.json({ urls: list }, { headers: { "Cache-Control": "public, s-maxage=300, stale-while-revalidate=600" } });
}
