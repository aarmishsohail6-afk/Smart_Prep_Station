import { promises as fs } from "fs";
import path from "path";
import { PDFDocument, PDFFont, PDFEmbeddedPage, rgb } from "pdf-lib";
import fontkit from "@pdf-lib/fontkit";
import { COVER_TEXT, type CoverTemplate } from "./config";
import type { CoverSpec } from "./resolve";

const DIR = path.join(process.cwd(), "assets", "covers");
const fileCache = new Map<string, Uint8Array>();

async function readAsset(name: string): Promise<Uint8Array> {
  if (!fileCache.has(name)) fileCache.set(name, new Uint8Array(await fs.readFile(path.join(DIR, name))));
  return fileCache.get(name)!;
}

/** Break the text into at most two lines, as evenly as the words allow. */
function splitTwoLines(text: string): string[] {
  const words = text.split(/\s+/);
  if (words.length < 2) return [text];
  let best = [text];
  let bestDiff = Infinity;
  for (let i = 1; i < words.length; i++) {
    const a = words.slice(0, i).join(" ");
    const b = words.slice(i).join(" ");
    const diff = Math.abs(a.length - b.length);
    if (diff < bestDiff) { bestDiff = diff; best = [a, b]; }
  }
  return best;
}

/** Largest size <= the design size at which every line fits inside the black shape. */
function fit(font: PDFFont, lines: string[], max: number): number {
  const widest = Math.max(...lines.map((l) => font.widthOfTextAtSize(l, COVER_TEXT.size)));
  return Math.min(COVER_TEXT.size, (COVER_TEXT.size * max) / widest);
}

export async function renderCovers(covers: CoverSpec[]): Promise<Uint8Array> {
  const out = await PDFDocument.create();
  out.registerFontkit(fontkit);
  const font = await out.embedFont(await readAsset(COVER_TEXT.fontFile), { subset: true });
  const [r, g, b] = COVER_TEXT.color;

  // Each template is embedded once and drawn on every page that uses it, so the
  // background image isn't duplicated per cover.
  const templates = new Map<CoverTemplate, { page: PDFEmbeddedPage; w: number; h: number }>();
  for (const t of Array.from(new Set(covers.map((c) => c.template)))) {
    const src = await PDFDocument.load(await readAsset(`${t}.pdf`));
    const srcPage = src.getPage(0);
    const { width, height } = srcPage.getSize();
    templates.set(t, { page: await out.embedPage(srcPage), w: width, h: height });
  }

  for (const cover of covers) {
    const t = templates.get(cover.template)!;
    const page = out.addPage([t.w, t.h]);
    page.drawPage(t.page, { x: 0, y: 0, width: t.w, height: t.h });

    const text = COVER_TEXT.uppercase ? cover.label.toUpperCase() : cover.label;
    let lines = [text];
    let size = fit(font, lines, COVER_TEXT.maxWidth);
    if (size < COVER_TEXT.minSize) {
      lines = splitTwoLines(text);
      size = Math.min(COVER_TEXT.twoLineMaxSize, fit(font, lines, COVER_TEXT.maxWidth));
    }

    // Vertically centre the block on the black shape: caps are ~0.7 of the size tall.
    const cap = size * 0.7;
    const gap = size * 1.12;
    const blockH = cap + gap * (lines.length - 1);
    let baseline = COVER_TEXT.centerY + blockH / 2 - cap;
    for (const line of lines) {
      const w = font.widthOfTextAtSize(line, size);
      page.drawText(line, { x: COVER_TEXT.centerX - w / 2, y: baseline, size, font, color: rgb(r, g, b) });
      baseline -= gap;
    }
  }
  return out.save();
}
