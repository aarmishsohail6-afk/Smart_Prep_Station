// node replay/build.mjs   (needs: npm i -D esbuild; project deps three, react, react-dom, lucide-react)
import { build } from "esbuild";
import { readFileSync, writeFileSync } from "node:fs";
import { resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";
const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const logo = "data:image/png;base64," + readFileSync(resolve(root, "public/images/logo.png")).toString("base64");
const shim = { name: "shim", setup(b) {
  b.onResolve({ filter: /^next\/link$/ }, () => ({ path: "next-link", namespace: "shim" }));
  b.onLoad({ filter: /.*/, namespace: "shim" }, () => ({ contents: `import React from "react"; export default function Link({href, children, ...p}){ return React.createElement("a",{href:"#",onClick:e=>e.preventDefault(),title:"(demo) goes to "+href,...p},children);}`, loader: "js", resolveDir: root }));
}};
const out = await build({ entryPoints: [resolve(root, "replay/entry.tsx")], bundle: true, write: false, format: "iife", minify: true, jsx: "automatic",
  alias: { "@": root }, plugins: [shim], define: { "process.env.NODE_ENV": '"production"' }, loader: { ".png": "dataurl" }, nodePaths: [resolve(root, "node_modules"), process.env.REPLAY_NODE_PATH || ""].filter(Boolean), logLevel: "warning" });
let js = out.outputFiles[0].text.split('"/images/logo.png"').join(JSON.stringify(logo));
// box photos are built from a template string, so map them at load time
const box = Object.fromEntries(["front", "back", "side", "top"].map((n) => [`/images/box/${n}.png`, "data:image/png;base64," + readFileSync(resolve(root, `public/images/box/${n}.png`)).toString("base64")]));
js = `{const m=${JSON.stringify(box)},d=Object.getOwnPropertyDescriptor(HTMLImageElement.prototype,"src");Object.defineProperty(HTMLImageElement.prototype,"src",{...d,set(v){d.set.call(this,m[v]||v)}})}` + js;
const css = ["app/(shop)/shop/bookshop.css", "app/(shop)/checkout.css", "app/(shop)/marginalia-pages.css"].map((f) => readFileSync(resolve(root, f), "utf8")).join("\n");
const util = `*{box-sizing:border-box}body{margin:0}h1,h2,p,dl,dd,dt{margin:0}a{color:inherit;text-decoration:none}
.flex{display:flex}.items-center{align-items:center}.gap-2{gap:8px}.gap-3{gap:12px}.mb-2{margin-bottom:8px}.w-4{width:16px}.h-4{height:16px}.w-5{width:20px}.h-5{height:20px}.font-medium{font-weight:500}.text-sm{font-size:14px}.tabular-nums{font-variant-numeric:tabular-nums}.animate-spin{animation:sp 1s linear infinite}@keyframes sp{to{transform:rotate(360deg)}}
.rp-bar{position:fixed;left:12px;top:12px;z-index:1000;display:flex;gap:10px;align-items:center;font:13px system-ui;background:#fff;border:1px solid #0002;border-radius:999px;padding:6px 10px;box-shadow:0 4px 14px #0002}.rp-bar button{border:0;border-radius:999px;background:#2a2521;color:#fff;padding:7px 14px;cursor:pointer}.rp-note{color:#9c4a2f}`;
const html = `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Order confirmation replay</title>
<link rel="preconnect" href="https://fonts.googleapis.com"><link href="https://fonts.googleapis.com/css2?family=Newsreader:ital,opsz,wght@0,6..72,400;0,6..72,500;1,6..72,400&family=Inter:wght@400;500;600&family=IBM+Plex+Mono:wght@400;500;600;700&display=swap" rel="stylesheet">
<style>${util}\n${css}</style></head><body><div id="app"></div><script>${js.replace(/<\/script/g, "<\\/script")}</script></body></html>`;
writeFileSync(resolve(root, "replay/order-confirmation-replay.html"), html);
console.log("wrote replay/order-confirmation-replay.html", (html.length / 1024).toFixed(0) + " KB");
