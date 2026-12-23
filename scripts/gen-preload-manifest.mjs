// Builds public/preloader/manifest.json: every static asset the site should have in the browser
// after the first visit (3D models, product art, images, fonts, the preloader's own files).
// Runs automatically before `next dev` / `next build`.
import { readdirSync, statSync, writeFileSync, mkdirSync, existsSync } from "node:fs";
import { join, extname, relative, sep } from "node:path";
import { createHash } from "node:crypto";

const PUBLIC = join(process.cwd(), "public");
const OK = new Set([".glb", ".gltf", ".jpg", ".jpeg", ".png", ".webp", ".avif", ".svg", ".woff", ".woff2", ".js", ".mjs"]);

function walk(dir, out = []) {
  if (!existsSync(dir)) return out;
  for (const name of readdirSync(dir).sort()) {
    const p = join(dir, name);
    const st = statSync(p);
    if (st.isDirectory()) walk(p, out);
    else if (OK.has(extname(name).toLowerCase())) out.push({ url: "/" + relative(PUBLIC, p).split(sep).join("/"), size: st.size, mtime: st.mtimeMs });
  }
  return out;
}

// order = priority: what the animation itself needs first, then the models, then the rest
const first = ["/preloader/logo.js", "/models/past-papers-bundle.glb", "/models/expert-notes-bundle.glb", "/models/slos-bundle.glb", "/models/book.glb"];
const files = [
  ...walk(join(PUBLIC, "preloader")).filter((f) => !f.url.endsWith("manifest.json")),
  ...walk(join(PUBLIC, "models")),
  ...walk(join(PUBLIC, "images")),
  ...walk(join(PUBLIC, "fonts")),
];
const seen = new Set();
const urls = [];
for (const u of [...files.filter((f) => f.url.startsWith("/preloader/")).map((f) => f.url), ...first, ...files.map((f) => f.url)]) {
  if (!seen.has(u) && files.some((f) => f.url === u)) { seen.add(u); urls.push(u); }
}
const version = createHash("sha1").update(files.map((f) => f.url + ":" + f.size).join("|")).digest("hex").slice(0, 10);
const bytes = files.reduce((a, f) => a + f.size, 0);
mkdirSync(join(PUBLIC, "preloader"), { recursive: true });
writeFileSync(join(PUBLIC, "preloader", "manifest.json"), JSON.stringify({ version, bytes, urls }, null, 1));
console.log(`[preload-manifest] ${urls.length} files, ${(bytes / 1048576).toFixed(1)} MB, v${version}`);
