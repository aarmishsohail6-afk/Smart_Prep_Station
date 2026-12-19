import { coverOf, modelOf } from "@/components/catalog/modelViewer";

export interface PreloadedProduct {
  slug: string;
  title: string;
  cover?: string;
  model?: string;
  /** the full product as returned by /api/products/<slug> */
  data: any;
}

const cache = new Map<string, PreloadedProduct>();
const pending = new Map<string, Promise<PreloadedProduct | null>>();

/** Resolves once the image has been downloaded and decoded (or failed / timed out), so it paints instantly later. */
function warmImage(url: string, timeoutMs = 6000): Promise<void> {
  return new Promise((resolve) => {
    const img = new Image();
    const done = () => resolve();
    const t = window.setTimeout(done, timeoutMs);
    img.onload = () => {
      window.clearTimeout(t);
      (img.decode ? img.decode().catch(() => {}) : Promise.resolve()).then(done);
    };
    img.onerror = () => { window.clearTimeout(t); done(); };
    img.src = url;
  });
}

/** Already-preloaded product, if any (lets ProductBook skip its own fetch). */
export function getPreloadedProduct(slug: string) {
  return cache.get(slug) ?? null;
}

/**
 * Fetches the product and downloads its cover BEFORE the book is opened, so the opening
 * animation always starts with the cover visible. Never rejects: resolves null if the product can't be loaded.
 */
export function preloadProduct(slug: string): Promise<PreloadedProduct | null> {
  const hit = cache.get(slug);
  if (hit) return Promise.resolve(hit);
  let p = pending.get(slug);
  if (!p) {
    p = fetch(`/api/products/${encodeURIComponent(slug)}`)
      .then((r) => r.json())
      .then(async (d) => {
        if (!d?.success) return null;
        const data = d.data;
        const cover = coverOf({ slug, media: data.media });
        const model = modelOf({ slug, media: data.media });
        if (cover) await warmImage(cover);
        const out: PreloadedProduct = { slug, title: data.name, cover, model, data };
        cache.set(slug, out);
        return out;
      })
      .catch(() => null)
      .finally(() => pending.delete(slug));
    pending.set(slug, p);
  }
  return p;
}
