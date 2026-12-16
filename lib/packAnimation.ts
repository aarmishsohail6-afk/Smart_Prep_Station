/**
 * "Packing your order" scene (box part): a kraft box opens, the bought books slide in, the flaps fold
 * shut, plain white tape seals it, then the box slides to the left (room for the receipt).
 *
 * Everything is a pure function of time (`render(t)`), so the overlay can play, pause or jump to the
 * end with no state to untangle. The WebGL renderer and textures are created once and
 * shared; `preparePack(items)` builds the per-order scene ahead of time so "Place order" only starts
 * the clock.
 */
import type * as TT from "three";
import { loadBookGltf } from "@/lib/bookModel";
import { coverOf, modelOf } from "@/components/catalog/modelViewer";

type THREE = typeof import("three");

export interface PackItem {
  /** cover image url (cart item image) */
  image?: string;
  name?: string;
  productId?: string;
  /** bundle products drop several copies into the box */
  isBundle?: boolean;
}

export interface PackController {
  /** length of the box sequence in seconds */
  duration: number;
  /** caption shown under the scene for a given time */
  caption: (t: number) => string;
  mount: (host: HTMLElement) => void;
  unmount: () => void;
  render: (t: number) => void;
  /** 0 → 1: the finished box keeps sliding left until it is off screen */
  setExit: (k: number) => void;
  dispose: () => void;
}

/* ───────────────────────── dimensions (1 unit ≈ 1 cm) ───────────────────────── */
const L = 32; // box length (x) – the tape runs along this
const W = 26; // box width  (z)
const H = 13; // box height (y)
const T = 0.35; // cardboard thickness
// open angles, measured from closed. The front flap folds right down so it never hides the books.
const FLAP_OPEN_FRONT = (208 * Math.PI) / 180;
const FLAP_OPEN_BACK = (112 * Math.PI) / 180;
const FLAP_OPEN_MINOR = (128 * Math.PI) / 180;
const FLAP_T = 0.16; // major flaps sit (nearly) flush, so the shut box reads as one solid
const BOOK_H = 20; // cover height in scene units
const BUNDLE_COPIES = 6; // every bundle line shows its own stack of copies
const MAX_BOOKS = 40;
const TAPE_W = 4.4;
const TAPE_DROP = 6; // how far the tape wraps down each end wall
const LOGO_SRC = "/images/logo.png";
const LOGO_FACE_W = 0.52; // logo width as a share of the front face
const YAW_START = -0.4;
const YAW_END = -0.2;
const FOV = 28;
const SLIDE_LEFT = -24; // final x of the box
const EXIT_LEFT = -130; // extra slide when the box leaves the screen after the receipt

/** timeline (seconds) */
const T_DROP = [0, 0.9];
const T_OPEN_MINOR = [0.7, 1.5];
const T_OPEN_MAJOR = [1.0, 1.9];
const T_BOOKS = 2.1;
const BOOK_DUR = 0.95;
const T_CLOSE_MINOR = [0, 0.8]; // offsets from closeAt
const T_CLOSE_BACK = [0.45, 1.25];
const T_CLOSE_FRONT = [0.75, 1.65];
const T_TAPE_LEN = 1.5;
const T_SLIDE_LEN = 1.4;
const T_END_HOLD = 0.6;

/* ───────────────────────── easing helpers ───────────────────────── */
const clamp = (v: number, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const seg = (t: number, a: number, b: number) => clamp((t - a) / (b - a));
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
const inOut = (k: number) => (k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2);
const outCubic = (k: number) => 1 - Math.pow(1 - k, 3);
const outBack = (k: number, s = 1.1) => 1 + (s + 1) * Math.pow(k - 1, 3) + s * Math.pow(k - 1, 2);

type Face = "front" | "back" | "side" | "top";

/** Cardboard photos taken from the low-poly box model, re-laid to this box's proportions so nothing stretches. */
async function boxFaces(THREE: THREE, fallback: TT.Texture): Promise<Record<Face, TT.Texture>> {
  const load = (n: Face) =>
    new Promise<HTMLImageElement | null>((res) => {
      const img = new Image();
      img.onload = () => res(img);
      img.onerror = () => res(null);
      img.src = `/images/box/${n}.png`;
    });
  const [front, back, side, top] = await Promise.all([load("front"), load("back"), load("side"), load("top")]);
  const make = (img: HTMLImageElement | null, w: number, h: number, paint: (g: CanvasRenderingContext2D, i: HTMLImageElement) => void) => {
    if (!img) return fallback;
    const { c, g } = canvas2d(w, h);
    paint(g, img);
    // pull the photo toward the site's oak / paper palette, keeping its grain
    g.globalCompositeOperation = "saturation";
    g.fillStyle = "rgba(128,128,128,0.35)";
    g.fillRect(0, 0, w, h);
    g.globalCompositeOperation = "soft-light";
    g.fillStyle = "rgba(216,195,163,0.6)";
    g.fillRect(0, 0, w, h);
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 8;
    return t;
  };
  return {
    front: make(front, 1024, 416, (g, i) => {
      g.drawImage(i, 0, 70, 256, 104, 0, 0, 1024, 416); // plain board
      g.drawImage(i, 6, 7, 88, 56, 40, 36, 157, 100); // barcode
      g.drawImage(i, 174, 8, 54, 54, 876, 36, 100, 100); // recycle mark
    }),
    back: make(back, 1024, 416, (g, i) => g.drawImage(i, 0, 40, 256, 104, 0, 0, 1024, 416)),
    side: make(side, 832, 416, (g, i) => g.drawImage(i, 0, 190, 256, 128, 0, 0, 832, 416)),
    top: make(top, 512, 1024, (g, i) => g.drawImage(i, 0, 0, 512, 1024)),
  };
}

/* ───────────────────────── shared (built once) ───────────────────────── */
interface Shared {
  THREE: THREE;
  renderer: TT.WebGLRenderer;
  canvas: HTMLCanvasElement;
  env: TT.Texture;
  kraft: TT.CanvasTexture;
  faces: Record<Face, TT.Texture>;
  logo: TT.Texture | null;
  blob: TT.CanvasTexture;
}

let sharedP: Promise<Shared> | null = null;

/** Starts the one-time work: three.js, WebGL context, textures, the book model. Safe to call often. */
export function preloadPackAssets(): Promise<Shared> {
  if (!sharedP) {
    sharedP = buildShared();
    sharedP.catch(() => {
      sharedP = null;
    });
  }
  return sharedP;
}

function canvas2d(w: number, h: number) {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  return { c, g: c.getContext("2d")! };
}

/** Cover / logo loader. Falls back to Next's same-origin optimiser if a direct CORS load fails. */
function loadTexture(THREE: THREE, url: string, timeoutMs = 4000): Promise<TT.Texture | null> {
  const loader = new THREE.TextureLoader();
  loader.setCrossOrigin("anonymous");
  const attempt = (src: string) =>
    new Promise<TT.Texture | null>((res) => loader.load(src, res, undefined, () => res(null)));
  const load = attempt(url).then((t) =>
    t || !/^https?:/.test(url) ? t : attempt(`/_next/image?url=${encodeURIComponent(url)}&w=640&q=85`),
  );
  return Promise.race([load, new Promise<null>((res) => setTimeout(() => res(null), timeoutMs))]).then((t) => {
    if (t) {
      t.colorSpace = THREE.SRGBColorSpace;
      t.anisotropy = 8;
    }
    return t;
  });
}

async function buildShared(): Promise<Shared> {
  const [THREE, { RoomEnvironment }] = await Promise.all([
    import("three"),
    import("three/examples/jsm/environments/RoomEnvironment.js"),
  ]);

  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "high-performance" });
  renderer.setClearColor(0x000000, 0);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  const canvas = renderer.domElement;
  canvas.style.cssText = "display:block;width:100%;height:100%";

  const pmrem = new THREE.PMREMGenerator(renderer);
  const env = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  pmrem.dispose();

  // kraft cardboard
  const k = canvas2d(512, 512);
  k.g.fillStyle = "#c79a62";
  k.g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 2600; i++) {
    const a = Math.random() * 0.07;
    k.g.fillStyle = Math.random() < 0.5 ? `rgba(90,55,20,${a})` : `rgba(255,235,200,${a})`;
    k.g.fillRect(Math.random() * 512, Math.random() * 512, 1 + Math.random() * 34, 1);
  }
  const kraft = new THREE.CanvasTexture(k.c);
  kraft.colorSpace = THREE.SRGBColorSpace;
  kraft.wrapS = kraft.wrapT = THREE.RepeatWrapping;
  kraft.anisotropy = 8;

  // soft contact shadow
  const b = canvas2d(256, 256);
  const gr = b.g.createRadialGradient(128, 128, 10, 128, 128, 128);
  gr.addColorStop(0, "rgba(60,40,20,0.38)");
  gr.addColorStop(1, "rgba(60,40,20,0)");
  b.g.fillStyle = gr;
  b.g.fillRect(0, 0, 256, 256);
  const blob = new THREE.CanvasTexture(b.c);

  const logo = await loadTexture(THREE, LOGO_SRC);
  const faces = await boxFaces(THREE, kraft);
  return { THREE, renderer, canvas, env, kraft, faces, logo, blob };
}

/* ───────────────────────── product lookup ───────────────────────── */
type ProductInfo = { model?: string; cover?: string; isBundle: boolean };
let productsP: Promise<Map<string, ProductInfo>> | null = null;

/** id → 3D model, cover and bundle flag, resolved the same way the product page does it. */
export function preloadBundleIds(): Promise<Map<string, ProductInfo>> {
  if (!productsP) {
    productsP = fetch("/api/products?limit=100")
      .then((r) => (r.ok ? r.json() : Promise.reject(r.status)))
      .then((j) => {
        const list = Array.isArray(j.data) ? j.data : j.data?.products ?? [];
        return new Map<string, ProductInfo>(
          list.map((p: any) => {
            const media = [...(p.media ?? []), ...(p.modelUrl ? [{ url: p.modelUrl, type: "MODEL_3D" }] : [])];
            const q = { slug: p.slug as string, media };
            return [p.id, { model: modelOf(q), cover: coverOf(q), isBundle: Boolean(p.isBundleDeal) }];
          }),
        );
      })
      .catch(() => {
        productsP = null;
        return new Map<string, ProductInfo>();
      });
  }
  return productsP;
}

/** The product's own .glb with all its materials; otherwise book.glb wearing the cover (as on the product page). */
async function loadProductBook(THREE: THREE, model: string | undefined, cover: string | undefined, aniso: number) {
  const { GLTFLoader } = await import("three/examples/jsm/loaders/GLTFLoader.js");
  let scene: TT.Object3D | null = null;
  let own = false;
  if (model) {
    try {
      scene = (await new GLTFLoader().loadAsync(model)).scene;
      own = true;
    } catch {}
  }
  if (!scene) scene = (await loadBookGltf(new GLTFLoader())).scene;
  const tex = !own && cover ? await loadTexture(THREE, cover) : null;

  const box = new THREE.Box3().setFromObject(scene);
  const size = box.getSize(new THREE.Vector3());
  const center = box.getCenter(new THREE.Vector3());

  scene.traverse((o) => {
    const mesh = o as TT.Mesh;
    if (!mesh.isMesh) return;
    mesh.castShadow = mesh.receiveShadow = true;
    const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
    mats.forEach((m) => {
      const mat = m as TT.MeshStandardMaterial;
      if (tex && mat.name === "Cover_Print") {
        const img = tex.image as { width: number; height: number };
        const k = Math.min(1, img.width / img.height / (size.x / size.y || 0.708));
        tex.flipY = false;
        tex.repeat.set(k, 1);
        tex.offset.set((1 - k) / 2, 0);
        mat.map = tex;
      }
      // keep the printed colours true and sharp at a slant
      mat.toneMapped = false;
      if (mat.map) mat.map.anisotropy = aniso;
      mat.needsUpdate = true;
    });
  });
  scene.position.sub(center);
  return { scene, size };
}

/* ───────────────────────── per-order scene ───────────────────────── */
export async function preparePack(items: PackItem[]): Promise<PackController> {
  const [S, products] = await Promise.all([preloadPackAssets(), preloadBundleIds()]);
  items = items.map((it) => ({ ...it, isBundle: it.isBundle ?? products.get(it.productId ?? "")?.isBundle ?? false }));
  const { THREE: TH, renderer, canvas } = S;
  // one book per cart line; bundles become a stack of identical copies
  const lines = items.length ? items : [{} as PackItem];
  const list = lines
    .flatMap((it) =>
      Array<PackItem>(it.isBundle ? BUNDLE_COPIES : 1).fill(it),
    )
    .slice(0, MAX_BOOKS);
  const n = list.length;

  const scene = new TH.Scene();
  scene.environment = S.env;
  scene.environmentIntensity = 0.55;
  const camera = new TH.PerspectiveCamera(FOV, 16 / 9, 1, 500);

  const key = new TH.DirectionalLight(0xfff1dc, 2.4);
  key.position.set(-30, 70, 50);
  key.castShadow = true;
  key.shadow.mapSize.set(1024, 1024);
  Object.assign(key.shadow.camera, { left: -60, right: 60, top: 60, bottom: -60, near: 10, far: 200 });
  key.shadow.bias = -0.0004;
  scene.add(key, new TH.HemisphereLight(0xfff6e8, 0xb89a72, 0.5));

  const disposables: { dispose: () => void }[] = [];
  const track = <X extends { dispose: () => void }>(x: X) => (disposables.push(x), x);

  const card = (map: TT.Texture, color = 0xffffff) =>
    track(new TH.MeshStandardMaterial({ map, bumpMap: map, bumpScale: 0.6, color, roughness: 0.95, metalness: 0 }));
  const frontMat = card(S.faces.front), backMat = card(S.faces.back), sideMat = card(S.faces.side), topMat = card(S.faces.top);
  const innerMat = card(S.faces.side, 0xc4ad92);
  const cube = (w: number, h: number, d: number, m: TT.Material | TT.Material[]) => {
    const mesh = new TH.Mesh(track(new TH.BoxGeometry(w, h, d)), m);
    mesh.castShadow = mesh.receiveShadow = true;
    return mesh;
  };

  /* contact shadow (stays on the ground, follows the box in x) */
  const blobMesh = new TH.Mesh(
    track(new TH.PlaneGeometry(L * 2.1, W * 2.1)),
    track(new TH.MeshBasicMaterial({ map: S.blob, transparent: true, depthWrite: false })),
  );
  blobMesh.rotation.x = -Math.PI / 2;
  blobMesh.position.y = -0.05;
  scene.add(blobMesh);

  /* ── box ── */
  const box = new TH.Group();
  scene.add(box);
  const bottom = cube(L, T, W, sideMat);
  bottom.position.y = T / 2;
  const innerFloor = cube(L - 2 * T, 0.05, W - 2 * T, innerMat);
  innerFloor.position.y = T + 0.03;
  const wallZ = (s: number) => {
    const m = cube(L, H, T, s > 0 ? frontMat : backMat);
    m.position.set(0, H / 2, s * (W / 2 - T / 2));
    return m;
  };
  const wallX = (s: number) => {
    const m = cube(T, H, W - 2 * T, sideMat);
    m.position.set(s * (L / 2 - T / 2), H / 2, 0);
    return m;
  };
  box.add(bottom, innerFloor, wallZ(1), wallZ(-1), wallX(1), wallX(-1));

  // Major flaps: same footprint and material as the walls, so no stepped "plates" once shut.
  const major = (s: number) => {
    const g = new TH.Group();
    g.position.set(0, H, s * (W / 2));
    const d = W / 2 - 0.02;
    // +y is the outside of the flap once shut: the two flaps share one top photo, seam in the middle
    const m = cube(L, FLAP_T, d, [topMat, topMat, topMat, innerMat, topMat, topMat]);
    m.position.set(0, FLAP_T / 2, -s * (d / 2));
    const at = m.geometry.attributes.position, uv = m.geometry.attributes.uv;
    for (let i = 0; i < at.count; i++) {
      const z = s * (W / 2) + m.position.z + at.getZ(i); // z on the shut box
      uv.setXY(i, 0.5 + z / W, 0.5 + at.getX(i) / L);
    }
    g.add(m);
    box.add(g);
    return g;
  };
  // Minor flaps tuck just under the rim, fully hidden when closed.
  const minorD = W / 2 - T - 0.1;
  const minor = (s: number) => {
    const g = new TH.Group();
    g.position.set(s * (L / 2 - T), H - FLAP_T - 0.02, 0);
    const m = cube(minorD, FLAP_T, W - 2 * T - 0.1, innerMat);
    m.position.set(-s * (minorD / 2), 0, 0);
    g.add(m);
    box.add(g);
    return g;
  };
  const majorP = major(1), majorN = major(-1), minorP = minor(1), minorN = minor(-1);

  /* ── logo: printed flat on the front face, lower-centre ── */
  if (S.logo) {
    const img = S.logo.image as { width: number; height: number };
    const lw = L * LOGO_FACE_W;
    const lh = (lw * img.height) / img.width;
    const mat = track(
      new TH.MeshStandardMaterial({
        map: S.logo, transparent: true, opacity: 0.92, roughness: 0.92, depthWrite: false,
        polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2,
      }),
    );
    const mesh = new TH.Mesh(track(new TH.PlaneGeometry(lw, lh)), mat);
    mesh.position.set(0, H * 0.36, W / 2 + 0.02);
    mesh.receiveShadow = true;
    box.add(mesh);
  }

  /* ── tape: ONE ribbon (down the left end, across the top, down the right end) ── */
  const top = H + FLAP_T + 0.05;
  const ex = L / 2 + 0.05;
  const r = 0.14; // tiny fold radius that still clears the cardboard edge
  const path: [number, number, number, number][] = []; // x, y, normal x, normal y
  const line = (x0: number, y0: number, x1: number, y1: number, nx: number, ny: number) => {
    for (let i = 0; i <= 40; i++) path.push([lerp(x0, x1, i / 40), lerp(y0, y1, i / 40), nx, ny]);
  };
  const fold = (cx: number, cy: number, a0: number, a1: number) => {
    for (let i = 1; i < 8; i++) {
      const a = lerp(a0, a1, i / 8);
      path.push([cx + r * Math.cos(a), cy + r * Math.sin(a), Math.cos(a), Math.sin(a)]);
    }
  };
  line(-ex, top - TAPE_DROP, -ex, top - r, -1, 0);
  fold(-ex + r, top - r, Math.PI, Math.PI / 2);
  line(-ex + r, top, ex - r, top, 0, 1);
  fold(ex - r, top - r, Math.PI / 2, 0);
  line(ex, top - r, ex, top - TAPE_DROP, 1, 0);
  const pos: number[] = [], nor: number[] = [], idx: number[] = [], dist: number[] = [0];
  path.forEach(([x, y, nx, ny], i) => {
    pos.push(x, y, -TAPE_W / 2, x, y, TAPE_W / 2);
    nor.push(nx, ny, 0, nx, ny, 0);
    if (i) {
      dist.push(dist[i - 1] + Math.hypot(x - path[i - 1][0], y - path[i - 1][1]));
      const a = (i - 1) * 2;
      idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2);
    }
  });
  const tapeGeo = track(new TH.BufferGeometry());
  tapeGeo.setAttribute("position", new TH.Float32BufferAttribute(pos, 3));
  tapeGeo.setAttribute("normal", new TH.Float32BufferAttribute(nor, 3));
  tapeGeo.setIndex(idx);
  const tape = new TH.Mesh(
    tapeGeo,
    track(new TH.MeshStandardMaterial({ color: 0x9c4a2f, roughness: 0.45, side: TH.DoubleSide })),
  );
  tape.receiveShadow = true;
  box.add(tape);

  /* ── books: the product page's 3D model, lying cover up ── */
  const aniso = renderer.capabilities.getMaxAnisotropy();
  const models = new Map<string, ReturnType<typeof loadProductBook>>();
  const modelFor = (it: PackItem) => {
    const info = products.get(it.productId ?? "");
    // cover-art path doubles as a hint: /models/<name>.jpg sits next to <name>.glb
    const model = info?.model ?? (it.image ? modelOf({ slug: "", media: [{ url: it.image }] }) : undefined);
    const cover = it.image || info?.cover;
    const key = `${model ?? ""}|${cover ?? ""}`;
    if (!models.has(key)) models.set(key, loadProductBook(TH, model, cover, aniso));
    return models.get(key)!;
  };
  const loaded = await Promise.all(list.map(modelFor));

  loaded.forEach(({ scene: source }) =>
    source.traverse((o) => {
      const mesh = o as TT.Mesh;
      if (!mesh.isMesh) return;
      track(mesh.geometry);
      (Array.isArray(mesh.material) ? mesh.material : [mesh.material]).forEach((m) => {
        Object.values(m).forEach((v) => (v as TT.Texture | null)?.isTexture && track(v as TT.Texture));
        track(m);
      });
    }),
  );

  // real proportions; books are only thinned when the stack would not fit in the box
  const maxT = (H - 2.6) / n;
  const thickness = loaded.map(({ size }) => Math.min((size.z * BOOK_H) / size.y, maxT));

  const books = loaded.map(({ scene: source, size }, i) => {
    const k = BOOK_H / size.y;
    const model = source.clone(true);
    const fitted = new TH.Group();
    fitted.add(model);
    fitted.scale.set(k, k, thickness[i] / size.z);
    const flat = new TH.Group();
    flat.add(fitted);
    flat.rotation.x = -Math.PI / 2; // cover (+z) faces up
    const g = new TH.Group();
    g.add(flat);
    g.visible = false;
    box.add(g);
    return g;
  });

  /* ── timeline ── */
  const slot = Math.min(0.55, 2.4 / n);
  const booksEnd = T_BOOKS + (n - 1) * slot + BOOK_DUR;
  const closeAt = booksEnd + 0.25;
  const tapeAt = closeAt + T_CLOSE_FRONT[1] + 0.25;
  const slideAt = tapeAt + T_TAPE_LEN + 0.35;
  const duration = slideAt + T_SLIDE_LEN + T_END_HOLD;

  const rest = (i: number) => T + 0.06 + thickness.slice(0, i).reduce((a, v) => a + v, 0) + thickness[i] / 2;

  const captionAt = (t: number) =>
    t < T_OPEN_MAJOR[1] ? "Getting your box ready…"
    : t < booksEnd ? "Packing your books…"
    : t < tapeAt ? "Closing the box…"
    : t < slideAt ? "Sealing it with care…"
    : "Ready to ship!";

  let exitK = 0;
  const render = (t: number) => {
    // drop-in
    const d = outBack(seg(t, T_DROP[0], T_DROP[1]), 0.7);
    box.position.y = lerp(26, 0, d) * (1 - 0) ;
    box.scale.setScalar(lerp(0.9, 1, outCubic(seg(t, 0, 0.7))));

    // slide to the left at the end
    const sl = inOut(seg(t, slideAt, slideAt + T_SLIDE_LEN));
    const boxX = lerp(0, SLIDE_LEFT, sl) + exitK * EXIT_LEFT;
    box.position.x = boxX;
    blobMesh.position.x = boxX;
    blobMesh.material.opacity = seg(t, 0, 0.8);
    box.rotation.y = lerp(YAW_START, YAW_END, inOut(seg(t, 0, duration)));

    // flaps: sides first, then back, then front
    const oMin = outCubic(seg(t, T_OPEN_MINOR[0], T_OPEN_MINOR[1]));
    const oMaj = outCubic(seg(t, T_OPEN_MAJOR[0], T_OPEN_MAJOR[1]));
    const shut = (r: number[]) => inOut(seg(t, closeAt + r[0], closeAt + r[1]));
    // a small springy lift as each big flap lands, like real card
    const bounce = (r: number[]) => Math.sin(seg(t, closeAt + r[1], closeAt + r[1] + 0.28) * Math.PI) * 0.05;
    const minorA = FLAP_OPEN_MINOR * oMin * (1 - shut(T_CLOSE_MINOR));
    minorP.rotation.z = -minorA;
    minorN.rotation.z = minorA;
    majorP.rotation.x = FLAP_OPEN_FRONT * oMaj * (1 - shut(T_CLOSE_FRONT)) + bounce(T_CLOSE_FRONT);
    majorN.rotation.x = -(FLAP_OPEN_BACK * oMaj * (1 - shut(T_CLOSE_BACK)) + bounce(T_CLOSE_BACK));

    // books: drop from above, lined up over the opening before they reach the rim
    books.forEach((g, i) => {
      const k = seg(t, T_BOOKS + i * slot, T_BOOKS + i * slot + BOOK_DUR);
      g.visible = k > 0;
      if (!g.visible) return;
      const align = outCubic(seg(k, 0, 0.5));
      const jx = Math.sin(i * 2.3) * 0.35; // slightly untidy, so copies read as a stack
      const jz = Math.cos(i * 1.7) * 0.3;
      g.position.set(lerp(6, jx, align), lerp(H + 20, rest(i), inOut(k)), lerp(5, jz, align));
      g.rotation.set(lerp(0.3, 0, align), lerp(0.25, Math.sin(i * 3.1) * 0.035, align), lerp(-0.1, 0, align));
    });

    // tape unrolls along the single ribbon
    const laid = inOut(seg(t, tapeAt, tapeAt + T_TAPE_LEN)) * dist[dist.length - 1];
    const segs = dist.findIndex((d) => d >= laid);
    tape.visible = laid > 0;
    tapeGeo.setDrawRange(0, (segs < 0 ? dist.length - 1 : segs) * 6);
    renderer.render(scene, camera);
  };

  /* ── mount / size ── */
  let host: HTMLElement | null = null;
  let ro: ResizeObserver | null = null;
  const fit = () => {
    if (!host) return;
    const w = Math.max(1, host.clientWidth), h = Math.max(1, host.clientHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    const half = Math.tan((FOV * Math.PI) / 360);
    const needW = 82; // world width that must stay visible (box + slide to the left)
    const dist = Math.max(100, needW / (2 * half * camera.aspect), 56 / (2 * half));
    // higher viewpoint and target: see into the box, with the box sitting lower on screen
    camera.position.set(-4, dist * 0.62, dist * 0.9);
    camera.lookAt(-4, 13, 0);
    camera.updateProjectionMatrix();
  };

  let lastT = 0;
  const ctl: PackController = {
    duration,
    caption: captionAt,
    mount(h) {
      host = h;
      h.appendChild(canvas);
      fit();
      ro = new ResizeObserver(() => {
        fit();
        render(lastT);
      });
      ro.observe(h);
      render(lastT);
    },
    unmount() {
      ro?.disconnect();
      ro = null;
      if (canvas.parentElement === host) host?.removeChild(canvas);
      host = null;
    },
    render(t) {
      lastT = t;
      render(t);
    },
    setExit(k) {
      exitK = Math.max(0, Math.min(1, k));
      render(lastT);
    },
    dispose() {
      ctl.unmount();
      disposables.forEach((d) => d.dispose());
      scene.clear();
    },
  };
  return ctl;
}
