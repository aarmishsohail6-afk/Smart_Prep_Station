let loaded = false;
/** Loads Google's <model-viewer> web component once, on demand. */
export function loadModelViewer() {
  if (loaded || typeof document === "undefined") return;
  loaded = true;
  const s = document.createElement("script");
  s.type = "module";
  s.src = "https://ajax.googleapis.com/ajax/libs/model-viewer/3.5.0/model-viewer.min.js";
  document.head.appendChild(s);
}

type M = { slug: string; media?: { url: string; type?: string }[] };
/** Flat cover art. The list API only returns the main image, so seeded bundles and subject books fall back to /models/<slug>.jpg */
export function coverOf(p: M): string | undefined {
  return p.media?.find((x) => x.type !== "MODEL_3D")?.url || (/-(bundle|subject)$/.test(p.slug) ? `/models/${p.slug}.jpg` : undefined);
}
/** The product's 3D book. Falls back to the .glb that sits next to its cover (/models/<name>.glb). */
export function modelOf(p: M): string | undefined {
  const own = p.media?.find((x) => x.type === "MODEL_3D")?.url;
  if (own) return own;
  const c = coverOf(p);
  return c && /\/models\/[^/]+\.jpg$/.test(c) ? c.replace(/\.jpg$/, ".glb") : undefined;
}
