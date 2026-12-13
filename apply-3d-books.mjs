// Run from the project root: node apply-3d-books.mjs
import fs from "node:fs";

const MODEL_COVER = `import { useEffect, useState } from "react";

export type ModelCover = { src: string; ratio: number };

const done = new Map<string, ModelCover>();
const pending = new Map<string, Promise<ModelCover>>();
let queue: Promise<unknown> = Promise.resolve();

/** Photographs the front of an uploaded GLB, so that model itself is the book's cover. */
async function shoot(url: string): Promise<ModelCover> {
  const THREE = await import("three");
  const { GLTFLoader } = await import("three/examples/jsm/loaders/GLTFLoader.js");
  const { RoomEnvironment } = await import("three/examples/jsm/environments/RoomEnvironment.js");

  const gltf = await new GLTFLoader().loadAsync(url);
  const box = new THREE.Box3().setFromObject(gltf.scene);
  const size = box.getSize(new THREE.Vector3());
  const mid = box.getCenter(new THREE.Vector3());
  const ratio = size.x / size.y || 0.708;

  const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
  try {
    renderer.setSize(Math.round(1200 * Math.min(ratio, 1.5)), Math.round((1200 * Math.min(ratio, 1.5)) / ratio), false);
    const scene = new THREE.Scene();
    scene.environment = new THREE.PMREMGenerator(renderer).fromScene(new RoomEnvironment(), 0.04).texture;
    const light = new THREE.DirectionalLight(0xfff3e2, 1.2);
    light.position.set(-1, 1, 2);
    scene.add(light, gltf.scene);
    const far = size.length() * 4;
    const cam = new THREE.OrthographicCamera(-size.x / 2, size.x / 2, size.y / 2, -size.y / 2, far / 1000, far);
    cam.position.set(mid.x, mid.y, mid.z + far / 2);
    renderer.render(scene, cam);
    return { src: renderer.domElement.toDataURL("image/png"), ratio };
  } finally {
    renderer.dispose();
    renderer.forceContextLoss();
  }
}

export function getModelCover(url: string) {
  let p = pending.get(url);
  if (!p) {
    p = queue.then(() => shoot(url)).then((c) => (done.set(url, c), c));
    queue = p.catch(() => {});
    p.catch(() => pending.delete(url));
    pending.set(url, p);
  }
  return p;
}

export function useModelCover(url?: string | null) {
  const [, tick] = useState(0);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    if (!url) return;
    let live = true;
    setFailed(false);
    getModelCover(url).then(() => live && tick((n) => n + 1), () => live && setFailed(true));
    return () => { live = false; };
  }, [url]);
  const cover = url ? done.get(url) : undefined;
  return { cover, loading: Boolean(url) && !cover && !failed };
}
`;

const CSS = `
/* uploaded 3D model as the book */
.cg-root .cg-art .cg-model{width:auto;height:80%;max-width:80%;transform:perspective(900px) rotateY(24deg)}
.cg-root .cg-art:hover .cg-model{transform:perspective(900px) rotateY(0deg) translateY(-8px)}
.cg-root .cgb-fly.model{--pw:min(36vw,440px,calc(88svh * var(--ratio)));--ph:calc(var(--pw) / var(--ratio))}
.cg-root .cgb-fly.model .cgb-front{background:none}
.cg-root .cgb-fly.model .cgb-front img{width:100%;height:100%}
.cg-root .cgb-plate{height:100%;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:14px;text-align:center;border:1px solid var(--line);border-radius:6px}
@media (max-width:759px){.cg-root .cgb-fly.model{--pw:min(94vw,460px);--ph:min(90svh,820px)}}
`;

const dir = "components/catalog/";
const out = new Map();
const eol = new Map();
const read = (f) => {
  if (!out.has(f)) {
    const t = fs.readFileSync(f, "utf8");
    eol.set(f, t.includes("\r\n") ? "\r\n" : "\n");
    out.set(f, t.replace(/\r\n/g, "\n"));
  }
  return out.get(f);
};
const edit = (f, from, to) => {
  const t = read(f);
  if (t.split(from).length !== 2) throw new Error(`${f}: could not find exactly once:\n${from}\nNothing was changed.`);
  out.set(f, t.replace(from, () => to));
};

if (fs.existsSync(dir + "modelCover.ts")) throw new Error("Already applied.");

const api = "app/api/products/route.ts";
edit(api, `where: { isMain: true },
                take: 1,
                select: { url: true, alt: true },`, `where: { OR: [{ isMain: true }, { type: "MODEL_3D" }] },
                select: { url: true, alt: true, type: true, isMain: true },`);
edit(api, `          ...p,\n`, `          ...p,
          modelUrl: p.media.find((m) => m.type === "MODEL_3D")?.url ?? null,
          media: p.media.filter((m) => m.isMain && m.type !== "MODEL_3D").slice(0, 1),
`);

const card = dir + "CatalogCard.tsx";
edit(card, `import "./catalog.css";`, `import { useModelCover } from "./modelCover";
import "./catalog.css";`);
edit(card, `  isFeatured?: boolean;\n`, `  isFeatured?: boolean;
  modelUrl?: string | null;
`);
edit(card, `  const img = product.media?.[0]?.url;`, `  const model = useModelCover(product.modelUrl);
  const img = product.media?.[0]?.url;
  const open = () => { if (!model.loading) onOpen(product); };`);
edit(card, `return onOpen(product);`, `return open();`);
edit(card, `ref={(el) => registerArt(product.slug, el)}
        onClick={() => onOpen(product)}`, `ref={(el) => { if (!model.cover) registerArt(product.slug, el); }}
        onClick={open}`);
edit(card, `{img ? <img src={img}`, `{model.cover ? (
          // the book flies out of, and back to, the model itself
          <img className="cg-model" src={model.cover.src} alt={product.name} ref={(el) => registerArt(product.slug, el)} />
        ) : model.loading ? null : img ? <img src={img}`);
edit(card, `onClick={() => onOpen(product)}>View Details`, `onClick={open} disabled={model.loading}>View Details`);

const cat = dir + "Catalog.tsx";
edit(cat, `cover?: string } | null>(null);`, `cover?: string; modelUrl?: string | null } | null>(null);`);
edit(cat, `cover: pr.media?.[0]?.url })}`, `cover: pr.media?.[0]?.url, modelUrl: pr.modelUrl })}`);
edit(cat, `          cover={open.cover}\n`, `          cover={open.cover}
          modelUrl={open.modelUrl}
`);

const book = dir + "ProductBook.tsx";
edit(book, `import { createElement, useEffect,`, `import { useEffect,`);
edit(book, `import "./catalog.css";`, `import { useModelCover } from "./modelCover";
import "./catalog.css";`);
// drop the old model-viewer loader
let t = read(book);
const a = t.indexOf("let mvLoaded = false;"), b = t.indexOf("function useDesktop()");
if (a < 0 || b < a) throw new Error("ProductBook.tsx: loader block not found. Nothing was changed.");
out.set(book, t.slice(0, a) + t.slice(b));
edit(book, `  cover?: string;\n  getOrigin`, `  cover?: string;
  modelUrl?: string | null;
  getOrigin`);
edit(book, `title, cover, getOrigin, onClose }`, `title, cover, modelUrl, getOrigin, onClose }`);
edit(book, `  const [view, setView] = useState<"3d" | "photo">("photo");\n`, "");
edit(book, `        if (prod.media?.some((m) => m.type === "MODEL_3D")) { setView("3d"); loadModelViewer(); }\n`, "");
// a deep link (?open=slug) only learns about the model once the product has loaded
edit(book, `  // open: the book flies`, `  const { cover: model, loading } = useModelCover(modelUrl || p?.media.find((m) => m.type === "MODEL_3D")?.url);
  const ready = Boolean(title || p || failed) && !loading;

  // open: the book flies`);
edit(book, `  useLayoutEffect(() => {\n`, `  useLayoutEffect(() => {
    if (!ready) return;
`);
edit(book, `    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // close:`, `    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ready]);

  // close:`);
edit(book, `  const model = p?.media.find((m) => m.type === "MODEL_3D");\n`, "");

t = read(book);
const s = t.indexOf(`        {view === "3d" && model ? (`), e = t.indexOf("  const avg = p?.avgRating");
if (s < 0 || e < s) throw new Error("ProductBook.tsx: media block not found. Nothing was changed.");
out.set(book, t.slice(0, s) + `        {model ? (
          <img src={model.src} alt={p?.name || title} />
        ) : images.length ? (
          <img src={images[Math.min(shot, images.length - 1)].url} alt={images[0].alt || p?.name || title} />
        ) : cover ? (
          <img src={cover} alt={title} />
        ) : null}
      </div>
      {!model && images.length > 1 && (
        <div className="cgb-thumbs">
          {images.map((m, i) => (
            <button key={m.id} type="button" className={"cgb-th" + (shot === i ? " on" : "")} onClick={() => setShot(i)}>
              <img src={m.url} alt="" />
            </button>
          ))}
        </div>
      )}
    </div>
  );

` + t.slice(e));

edit(book, `<div className="cgb-fly" ref={fly}`, `<div className={"cgb-fly" + (model ? " model" : "")} style={model ? { ["--ratio" as string]: model.ratio } : undefined} ref={fly}`);
edit(book, `{cover ? <img src={cover} alt="" /> : <span className="cg-ph">{title.charAt(0)}</span>}</div>`, `{model ? <img src={model.src} alt="" /> : cover ? <img src={cover} alt="" /> : <span className="cg-ph">{title.charAt(0)}</span>}</div>`);
edit(book, `<div className="cgb-inside">{media}</div>`, `<div className="cgb-inside">
                {model ? (
                  <div className="cgb-plate">
                    <p className="cg-h1">S</p>
                    <p className="cg-eyebrow">Smart Prep Station · Ex Libris</p>
                  </div>
                ) : media}
              </div>`);

out.set(dir + "catalog.css", read(dir + "catalog.css").trimEnd() + "\n" + CSS);

for (const [f, text] of out) fs.writeFileSync(f, text.replace(/\n/g, eol.get(f)));
fs.writeFileSync(dir + "modelCover.ts", MODEL_COVER);
console.log("Applied:", [...out.keys(), dir + "modelCover.ts"].join(", "));
