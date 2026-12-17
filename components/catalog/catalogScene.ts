import { loadBookGltf } from "@/lib/bookModel";
// Catalogue version of the landing page's card scene (components/shop/cardScene.ts): the same
// camera, lighting, entrance, hover and motion maths, but each product may bring its OWN .glb.
// One shared WebGL canvas draws one book per card tile. Cards are plain DOM; this only draws.
import type { BookOrigin } from "@/components/shop/bookScene";

export interface CardBook {
  cover?: string;
  /** the product's own 3D model; falls back to /models/book.glb wearing the cover art */
  model?: string;
  title?: string;
  color?: string;
  pages?: number;
  /** the tile the book stands in */
  el: () => HTMLElement | null;
}

export interface Snap {
  url: string;
  rect: { left: number; top: number; width: number; height: number };
}

export interface CardController {
  dispose: () => void;
  setHover: (i: number, on: boolean) => void;
  /** away: the book has left its tile (added to bag); false brings it back with the card-in motion */
  setAway: (i: number, on: boolean) => void;
  /** transparent image of just this book, as drawn right now, plus where it is on screen */
  snapshot: (i: number) => Snap | null;
  originFor: (i: number) => BookOrigin;
}

interface Opts {
  canvas: HTMLCanvasElement;
  host: HTMLElement;
  items: CardBook[];
}

/** Cards face the camera when hovered, so they need far less light than the angled shelf books. */
export const LIGHT = { key: 1.05, env: 0.35, fill: 0.2 };

export async function mountCatalogBooks(o: Opts): Promise<CardController> {
  const THREE = await import("three");
  const { GLTFLoader } = await import("three/examples/jsm/loaders/GLTFLoader.js");
  const { RoomEnvironment } = await import("three/examples/jsm/environments/RoomEnvironment.js");

  const { canvas, host, items } = o;
  const N = items.length;
  const PERSP = 1300;
  const REST = 28; // resting yaw (deg): spine visible on the left
  const THIN = 0.375; // same slim spine as the shelf books
  const variance = (k: string) => {
    let h = 37;
    for (const ch of k) h = (31 * h + ch.charCodeAt(0)) % 997;
    return (0.105 + (h % 11) / 220) * THIN; // identical formula to the shelves
  };
  const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
  const clamp = (v: number, a = 0, b = 1) => Math.max(a, Math.min(b, v));
  const rad = (d: number) => (d * Math.PI) / 180;
  const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
  renderer.setClearColor(0x000000, 0);
  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environmentIntensity = LIGHT.env;
  const key = new THREE.DirectionalLight(0xfff3e2, LIGHT.key);
  key.position.set(-600, 700, 900);
  scene.add(key);
  const fill = new THREE.DirectionalLight(0xdfe8ff, LIGHT.fill);
  fill.position.set(700, 100, 500);
  scene.add(fill);
  const cam = new THREE.PerspectiveCamera();
  cam.position.z = PERSP;
  cam.updateMatrixWorld();

  const BOOK = "/models/book.glb";
  const loader = new GLTFLoader();
  const defGltf = await loadBookGltf(new GLTFLoader());
  type Prep = { scene: import("three").Object3D; ctr: import("three").Vector3; h: number; mr: number; t: number; own: boolean };
  const prep = (scene: import("three").Object3D, own: boolean): Prep => {
    const bx = new THREE.Box3().setFromObject(scene);
    const sz = bx.getSize(new THREE.Vector3());
    const h = sz.y || 1;
    return { scene, ctr: bx.getCenter(new THREE.Vector3()), h, mr: sz.x / h || 0.708, t: sz.z || h * 0.05, own };
  };
  const base = prep(defGltf.scene, false);
  const custom = new Map<string, Promise<Prep>>();
  const modelFor = (url?: string): Promise<Prep> => {
    if (!url || url === BOOK) return Promise.resolve(base);
    let p = custom.get(url);
    if (!p) {
      p = loader.loadAsync(url).then((g) => prep(g.scene, true)).catch(() => base); // missing file: use the standard book
      custom.set(url, p);
    }
    return p;
  };
  const preps = await Promise.all(items.map((it) => modelFor(it.model)));
  const hs = new Array<number>(N);

  const texLoader = new THREE.TextureLoader();
  const texCache = new Map<string, import("three").Texture>();
  const groups = items.map((it, gi) => {
    const P = preps[gi];
    hs[gi] = P.h;
    const g = new THREE.Group();
    const m = P.scene.clone(true);
    m.position.set(-P.ctr.x, -P.ctr.y, -P.ctr.z);
    const inner = new THREE.Group();
    // standard book: same slim spine variance as the landing page; a product's own model keeps its shape
    if (!P.own) inner.scale.z = (variance(`${it.cover || ""}${gi}`) * P.h) / P.t;
    inner.add(m);
    g.add(inner);
    if (!P.own) {
      m.traverse((obj) => {
        const mesh = obj as import("three").Mesh;
        if (!mesh.isMesh || Array.isArray(mesh.material)) return;
        if (mesh.material.name !== "Cover_Print") return;
        const cm = (mesh.material as import("three").MeshPhysicalMaterial).clone();
        mesh.material = cm;
        const apply = (t: import("three").Texture) => { cm.map = t; cm.needsUpdate = true; };
        if (!it.cover) return;
        const hit = texCache.get(it.cover);
        if (hit) apply(hit);
        else
          texLoader.load(it.cover, (t) => {
            t.colorSpace = THREE.SRGBColorSpace;
            t.flipY = false;
            t.anisotropy = 8;
            const img = t.image as HTMLImageElement;
            const k = Math.min(1, img.width / img.height / P.mr);
            t.repeat.set(k, 1);
            t.offset.set((1 - k) / 2, 0);
            texCache.set(it.cover as string, t);
            apply(t);
          });
      });
    }
    g.visible = false;
    scene.add(g);
    return g;
  });

  let W = 0, H = 0, dpr = 0;
  const fit = () => {
    const w = host.clientWidth || 600;
    const h = host.clientHeight || 300;
    const d = Math.min(2, window.devicePixelRatio || 1);
    if (w === W && h === H && d === dpr) return;
    W = w; H = h; dpr = d;
    renderer.setPixelRatio(d);
    renderer.setSize(w, h, false);
    const n = 100;
    cam.projectionMatrix.makePerspective((-W / 2 * n) / PERSP, (W / 2 * n) / PERSP, (H / 2 * n) / PERSP, (-H / 2 * n) / PERSP, n, 4000);
    cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert();
  };
  fit();
  window.addEventListener("resize", fit);

  const corner = new THREE.Vector3();
  const bb = new THREE.Box3();
  const localRect = (g: import("three").Group) => {
    g.updateMatrixWorld(true);
    bb.setFromObject(g);
    let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
    for (let k = 0; k < 8; k++) {
      corner.set(k & 1 ? bb.max.x : bb.min.x, k & 2 ? bb.max.y : bb.min.y, k & 4 ? bb.max.z : bb.min.z).project(cam);
      const sx = ((corner.x + 1) / 2) * W, sy = ((1 - corner.y) / 2) * H;
      x0 = Math.min(x0, sx); x1 = Math.max(x1, sx); y0 = Math.min(y0, sy); y1 = Math.max(y1, sy);
    }
    return { x0, y0, x1, y1 };
  };

  const hov = new Array(N).fill(0);
  const hoverGoal = new Array(N).fill(0);
  const pres = new Array(N).fill(0);
  const seen = new Array(N).fill(false);
  const startAt = new Array(N).fill(0);
  const away = new Array(N).fill(false);
  const forced = new Array(N).fill(false);

  let visible = true;
  const io = new IntersectionObserver((es) => { visible = es[es.length - 1].isIntersecting; }, { rootMargin: "120px" });
  io.observe(host);

  let rafId = 0, last = performance.now(), alive = true;
  const place = (now: number, dt: number) => {
    const hr = host.getBoundingClientRect();
    groups.forEach((g, i) => {
      const el = items[i].el();
      if (!el) { g.visible = false; return; }
      const r = el.getBoundingClientRect();
      if (!seen[i] && r.top < window.innerHeight * 0.92 && r.bottom > 0) {
        seen[i] = true;
        startAt[i] = now + (i % 4) * 70;
      }
      const goal = seen[i] && now >= startAt[i] && !away[i] ? 1 : 0;
      pres[i] = reduced ? goal : away[i] ? 0 : pres[i] + (goal - pres[i]) * (1 - Math.exp(-dt * 3.2));
      if (Math.abs(goal - pres[i]) < 0.002) pres[i] = goal;
      hov[i] = reduced ? hoverGoal[i] : hov[i] + (hoverGoal[i] - hov[i]) * (1 - Math.exp(-dt * 7));
      const p = ease(clamp(pres[i]));
      const e = ease(clamp(hov[i]));
      const BH = r.height * 0.74;
      const cx = r.left - hr.left + r.width / 2;
      const cy = r.top - hr.top + r.height * 0.47;
      g.visible = pres[i] > 0.02 && !forced[i];
      g.position.set(cx - W / 2, H / 2 - cy - (1 - p) * 0.14 * BH + e * 0.035 * BH, 0);
      g.rotation.set(0, rad(lerp(lerp(70, REST, p), 0, e)), 0); // hover: the book stands straight
      g.scale.setScalar((BH / hs[i]) * (0.94 + 0.06 * p) * (1 + 0.03 * e));
    });
  };
  const frame = (now: number) => {
    if (!alive) return;
    rafId = requestAnimationFrame(frame);
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    if (!visible) return;
    fit();
    place(now, dt);
    renderer.render(scene, cam);
  };
  rafId = requestAnimationFrame(frame);

  const snapRef: { fn?: (i: number, force?: boolean) => Snap | null } = {};
  const originFor = (i: number): BookOrigin => ({
    // a transparent render of this book as it stands in its tile, even while it is hidden (used to fly it to the bag)
    snapshot: () => snapRef.fn?.(i, true) ?? null,
    rect: () => {
      const r = localRect(groups[i]);
      const c = canvas.getBoundingClientRect();
      return { left: c.left + r.x0, top: c.top + r.y0, width: r.x1 - r.x0, height: r.y1 - r.y0 };
    },
    hide: (h) => { forced[i] = h; groups[i].visible = !h && pres[i] > 0.02; },
  });

  return {
    originFor,
    setHover: (i, on) => { hoverGoal[i] = on ? 1 : 0; },
    setAway: (i, on) => { away[i] = on; if (on) { pres[i] = 0; groups[i].visible = false; } },
    snapshot: (snapRef.fn = (i: number, force?: boolean) => {
      try {
        const prev = groups.map((g) => g.visible);
        groups.forEach((g, k) => (g.visible = k === i && (!!force || prev[k])));
        renderer.render(scene, cam);
        const r = localRect(groups[i]);
        const pad = 2, d = renderer.getPixelRatio();
        const x0 = Math.max(0, r.x0 - pad), y0 = Math.max(0, r.y0 - pad);
        const w = Math.min(W, r.x1 + pad) - x0, h = Math.min(H, r.y1 + pad) - y0;
        const c2 = document.createElement("canvas");
        c2.width = Math.max(1, Math.round(w * d));
        c2.height = Math.max(1, Math.round(h * d));
        c2.getContext("2d")!.drawImage(canvas, x0 * d, y0 * d, w * d, h * d, 0, 0, c2.width, c2.height);
        const url = c2.toDataURL("image/png");
        groups.forEach((g, k) => (g.visible = prev[k]));
        const cr = canvas.getBoundingClientRect();
        return { url, rect: { left: cr.left + x0, top: cr.top + y0, width: w, height: h } };
      } catch {
        return null;
      }
    }),
    dispose: () => {
      alive = false;
      cancelAnimationFrame(rafId);
      window.removeEventListener("resize", fit);
      io.disconnect();
      pmrem.dispose();
      renderer.dispose();
    },
  };
}
