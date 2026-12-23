// Preloading + browser-cache helpers for the intro animation.
// Every asset is fetched once and stored in Cache Storage (also warms the normal HTTP cache).
// A localStorage stamp remembers when that happened, so returning visitors skip the animation for 7 days.

export const STAMP_KEY = "sps_pre_v1";
export const WEEK_MS = 7 * 24 * 60 * 60 * 1000;
const CACHE_PREFIX = "sps-assets-";

export interface Manifest { version: string; urls: string[]; extra: string[] }
export interface WarmResult { total: number; failed: number; staticFailed: number }

async function json<T>(url: string): Promise<T | null> {
  try {
    const r = await fetch(url, { cache: "no-cache" });
    return r.ok ? ((await r.json()) as T) : null;
  } catch {
    return null;
  }
}

/** static files (build-time manifest) + products/landing media from the database */
export async function loadManifest(): Promise<Manifest> {
  const [s, d] = await Promise.all([
    json<{ version: string; urls: string[] }>("/preloader/manifest.json"),
    json<{ urls: string[] }>("/api/preload-assets"),
  ]);
  const urls = s?.urls ?? [];
  const have = new Set(urls);
  const extra = (d?.urls ?? []).filter((u) => !have.has(u));
  return { version: s?.version ?? "0", urls, extra };
}

const abs = (u: string) => new URL(u, location.href).href;
const sameOrigin = (u: string) => abs(u).startsWith(location.origin);

async function openCache(version: string) {
  const name = CACHE_PREFIX + version;
  const cache = await caches.open(name);
  // drop caches of older builds
  for (const k of await caches.keys()) if (k.startsWith(CACHE_PREFIX) && k !== name) await caches.delete(k);
  return cache;
}

/** download every asset not already stored; onProgress(done, total) after each one */
export async function warm(m: Manifest, onProgress: (done: number, total: number) => void, concurrency = 4): Promise<WarmResult> {
  const all = [...m.urls, ...m.extra];
  const total = all.length;
  let done = 0, failed = 0, staticFailed = 0, next = 0;
  if (!("caches" in window)) { // very old browser: just fetch so the HTTP cache is warm
    await Promise.all(all.map((u) => fetch(u).catch(() => {})));
    onProgress(total, total);
    return { total, failed: 0, staticFailed: 0 };
  }
  const cache = await openCache(m.version);
  const staticSet = new Set(m.urls);
  async function one(u: string) {
    const key = abs(u);
    try {
      if (await cache.match(key)) return;
      let res: Response;
      try {
        res = await fetch(key, sameOrigin(u) ? undefined : { mode: "cors", credentials: "omit" });
      } catch {
        if (sameOrigin(u)) throw new Error("net");
        res = await fetch(key, { mode: "no-cors", credentials: "omit" }); // opaque, still cacheable
      }
      if (res.type !== "opaque" && !res.ok) throw new Error(String(res.status));
      await cache.put(key, res);
    } catch {
      failed++;
      if (staticSet.has(u)) staticFailed++;
    }
  }
  async function worker() {
    while (next < all.length) {
      const u = all[next++];
      await one(u);
      onProgress(++done, total);
    }
  }
  await Promise.all(Array.from({ length: concurrency }, worker));
  return { total, failed, staticFailed };
}

/** true when every same-origin file of the manifest is still in Cache Storage */
export async function isWarm(m: Manifest): Promise<boolean> {
  try {
    if (!("caches" in window) || !m.urls.length) return false;
    const cache = await caches.open(CACHE_PREFIX + m.version);
    const have = new Set((await cache.keys()).map((r) => r.url));
    return m.urls.every((u) => have.has(abs(u)));
  } catch {
    return false;
  }
}

export function readStamp(): number {
  try { return Number(JSON.parse(localStorage.getItem(STAMP_KEY) || "{}").t) || 0; } catch { return 0; }
}
export function writeStamp(version: string) {
  try { localStorage.setItem(STAMP_KEY, JSON.stringify({ t: Date.now(), v: version })); } catch {}
}
