import { loadBookGltf } from "@/lib/bookModel";
// Shared helper: draws copies of /models/book.glb (with the cover art) into one canvas.
// Same camera/lighting approach as BookArcHero (CSS-style 1100px perspective).
//
// Proportions and poses follow the Marginalia reference build:
//   book height --bh = clamp(150px, 19vw, 250px), slim spines (about 0.04..0.06 of height)
//   shelf  - perspective 1100px, vanishing point at 35% of the stage height (we look slightly
//            down on the books), rest pose rotateY(66deg), spine-forward, one book leans -5deg.
//            hover: lifts 12% of its height, comes 32% forward and turns to 14deg; its
//            neighbours make room.
//   scroll - perspective 1700px, rotateY 90 -> 18 -> 8 deg as the page scrolls, with a small
//            bob and a breathing rotateX.

export interface SceneItem {
  cover?: string;
  /** the book's own .glb (cover art baked in). Without it the standard book.glb wears `cover`. */
  model?: string;
}

/** Where a 3D book is on screen, and a way to hide the real one while a flying copy is shown. */
export interface BookOrigin {
  rect: () => { left: number; top: number; width: number; height: number };
  hide: (hidden: boolean) => void;
  /** transparent render of the book as it stands in its tile (only some scenes provide it) */
  snapshot?: () => { url: string; rect: { left: number; top: number; width: number; height: number } } | null;
}

export interface SceneController {
  dispose: () => void;
  originFor: (index: number) => BookOrigin;
}

export interface TipInfo {
  index: number;
  /** pixels inside the stage */
  x: number;
  y: number;
}

interface MountOpts {
  canvas: HTMLCanvasElement;
  stage: HTMLElement;
  items: SceneItem[];
  mode: "shelf" | "scroll";
  onPick?: (index: number, origin: BookOrigin) => void;
  onTip?: (tip: TipInfo | null) => void;
  getProgress?: () => number;
}

export async function mountBooks(o: MountOpts): Promise<SceneController> {
  const THREE = await import("three");
  const { GLTFLoader } = await import("three/examples/jsm/loaders/GLTFLoader.js");
  const { RoomEnvironment } = await import("three/examples/jsm/environments/RoomEnvironment.js");

  const { canvas, stage, items, mode } = o;
  const N = items.length;
  const PERSP = mode === "scroll" ? 1700 : 1100;
  const SHELF_LIP = 22; // board top sits this far above the stage bottom (see .bs-board)
  const SHELF_VP = 0.35; // vanishing point, as a fraction of the stage height
  const REST = 66; // shelf rest angle (deg)
  const OUT = 14; // shelf pulled-out angle (deg)
  const THIN = 0.375; // spine thickness multiplier vs the reference build (0.12 of height)
  const lerp = (a: number, b: number, t: number) => a + (b - a) * t
  const clamp = (v: number, a = 0, b = 1) => Math.max(a, Math.min(b, v));
  const rad = (d: number) => (d * Math.PI) / 180;
  const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
  renderer.setClearColor(0x000000, 0);
  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environmentIntensity = 0.6;
  const key = new THREE.DirectionalLight(0xfff3e2, 1.9);
  key.position.set(-600, 700, 900);
  scene.add(key);
  const fill = new THREE.DirectionalLight(0xdfe8ff, 0.5);
  fill.position.set(700, 100, 500);
  scene.add(fill);
  const cam = new THREE.PerspectiveCamera();
  cam.position.z = PERSP;
  cam.updateMatrixWorld();

  // The standard book (wears a cover texture) plus any per-item models (cover art baked in, true shape kept).
  const BOOK = "/models/book.glb";
  const defGltf = await loadBookGltf(new GLTFLoader());
  type Prep = { scene: import("three").Object3D; ctr: import("three").Vector3; h: number; mr: number; t: number; own: boolean };
  const prep = (sc: import("three").Object3D, own: boolean): Prep => {
    const bx = new THREE.Box3().setFromObject(sc);
    const sz = bx.getSize(new THREE.Vector3());
    const h = sz.y || 1;
    return { scene: sc, ctr: bx.getCenter(new THREE.Vector3()), h, mr: sz.x / h || 0.708, t: sz.z || h * 0.05, own };
  };
  const baseP = prep(defGltf.scene, false);
  const customLoader = new GLTFLoader();
  const customP = new Map<string, Promise<Prep>>();
  const modelFor = (url?: string): Promise<Prep> => {
    if (!url || url === BOOK) return Promise.resolve(baseP);
    let pr = customP.get(url);
    if (!pr) {
      pr = customLoader.loadAsync(url).then((g) => prep(g.scene, true)).catch(() => baseP); // missing file: standard book
      customP.set(url, pr);
    }
    return pr;
  };
  const preps = await Promise.all(items.map((it) => modelFor(it.model)));
  const MR0 = preps[0]?.mr ?? baseP.mr;
  // deterministic per-book variation (same hash as the reference build): 0.105 .. 0.155
  const variance = (key: string) => {
    let h = 37;
    for (const ch of key) h = (31 * h + ch.charCodeAt(0)) % 997;
    return (0.105 + (h % 11) / 220) * THIN; // reference variation, slimmed down
  };
  const thick = items.map((it, i) =>
    preps[i].own ? preps[i].t / preps[i].h : mode === "shelf" ? variance(`${it.cover || ""}${i}`) : 0.12 * THIN
  );
  const hash01 = (key: string) => {
    let h = 7;
    for (const ch of key) h = (29 * h + ch.charCodeAt(0)) % 991;
    return h / 991;
  };
  const sizeK = items.map((it, i) => (mode === "shelf" ? 0.95 + hash01(`${it.cover || ""}${i}`) * 0.09 : 1));

  const texLoader = new THREE.TextureLoader();
  const texCache = new Map<string, import("three").Texture>();
  const hidden: boolean[] = new Array(N).fill(false);
  const groups = items.map((it, gi) => {
    const P = preps[gi];
    const g = new THREE.Group();
    g.rotation.order = "ZYX"; // spin about the vertical first, then lean in the screen plane
    const m = P.scene.clone(true);
    // shelf books pivot on their bottom edge so they always stand on the board
    m.position.set(-P.ctr.x, mode === "shelf" ? -(P.ctr.y - P.h / 2) : -P.ctr.y, -P.ctr.z);
    // standard book: thicker spine than the raw model so tilted books show a proper spine edge.
    // A book's own model keeps its real thickness.
    const inner = new THREE.Group();
    if (!P.own) inner.scale.z = (thick[gi] * P.h) / P.t; // real book thickness (see header)
    inner.add(m);
    g.add(inner);
    if (!P.own) m.traverse((obj) => {
      const mesh = obj as import("three").Mesh;
      if (!mesh.isMesh || Array.isArray(mesh.material)) return;
      if (mesh.material.name === "Cover_Print" && it.cover) {
        const cm = (mesh.material as import("three").MeshPhysicalMaterial).clone();
        mesh.material = cm;
        const apply = (t: import("three").Texture) => {
          cm.map = t;
          cm.needsUpdate = true;
        };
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
      }
    });
    scene.add(g);
    return g;
  });

  // Shadows: circular radial blobs lying on the shelf / ground (a wide soft penumbra plus a
  // tighter, darker contact core), drawn in the same perspective as the books.
  const blob = (stops: [number, number][]) => {
    const c = document.createElement("canvas");
    c.width = c.height = 256;
    const x = c.getContext("2d")!;
    const g = x.createRadialGradient(128, 128, 0, 128, 128, 128);
    stops.forEach(([o, a]) => g.addColorStop(o, `rgba(46,32,18,${a})`));
    x.fillStyle = g;
    x.fillRect(0, 0, 256, 256);
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    return t;
  };
  const softTex = blob([[0, 0.5], [0.35, 0.3], [0.7, 0.09], [1, 0]]);
  const coreTex = blob([[0, 0.78], [0.45, 0.4], [0.8, 0.08], [1, 0]]);
  const shadowGeo = new THREE.PlaneGeometry(1, 1);
  const mkShadow = (tex: import("three").Texture) => {
    const m = new THREE.Mesh(
      shadowGeo,
      new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false, toneMapped: false })
    );
    m.renderOrder = -1;
    m.rotation.x = -Math.PI / 2;
    scene.add(m);
    return m;
  };
  const shadows = groups.map(() => ({ soft: mkShadow(softTex), core: mkShadow(coreTex) }));
  // floorY: world y of the surface the book stands on. lift: 0..1, how far it has left it.
  const placeShadow = (i: number, bhs: number, foot: number, floorY: number, lift: number) => {
    const g = groups[i];
    const { soft, core } = shadows[i];
    soft.visible = core.visible = g.visible;
    const spread = 1 + 0.18 * lift;
    soft.position.set(g.position.x, floorY + 0.4, g.position.z);
    core.position.set(g.position.x, floorY + 0.8, g.position.z);
    soft.scale.set(Math.max(foot * 1.55, bhs * 0.55) * spread, bhs * 0.46 * spread, 1);
    core.scale.set(foot * 1.05 * spread, bhs * 0.2 * spread, 1);
    (soft.material as import("three").MeshBasicMaterial).opacity = 1 - 0.3 * lift;
    (core.material as import("three").MeshBasicMaterial).opacity = 1 - 0.5 * lift;
  };

  let W = 0, H = 0, dpr = 0, OY = 0;
  const fit = () => {
    const w = stage.clientWidth || 600;
    const h = stage.clientHeight || 300;
    const d = Math.min(2, window.devicePixelRatio || 1);
    if (w === W && h === H && d === dpr) return;
    W = w; H = h; dpr = d;
    renderer.setPixelRatio(d);
    renderer.setSize(w, h, false);
    // shelf: vanishing point at 35% of the stage, so we look slightly down on the books.
    // scroll: horizon through the middle.
    OY = mode === "shelf" ? h * SHELF_VP : h / 2;
    const n = 100, ox = w / 2;
    cam.projectionMatrix.makePerspective(
      (-ox * n) / PERSP, ((w - ox) * n) / PERSP, (OY * n) / PERSP, (-(h - OY) * n) / PERSP, n, 4000
    );
    cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert();
  };
  fit();
  window.addEventListener("resize", fit);

  // screen rectangle of a book, relative to the canvas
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
  const originFor = (i: number): BookOrigin => ({
    rect: () => {
      const r = localRect(groups[i]);
      const c = canvas.getBoundingClientRect();
      return { left: c.left + r.x0, top: c.top + r.y0, width: r.x1 - r.x0, height: r.y1 - r.y0 };
    },
    hide: (h) => { hidden[i] = h; groups[i].visible = !h; },
  });

  const ray = new THREE.Raycaster();
  const ndc = new THREE.Vector2();
  const pick = (e: PointerEvent) => {
    const r = canvas.getBoundingClientRect();
    ndc.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    ray.setFromCamera(ndc, cam);
    const hit = ray.intersectObjects(groups.filter((_, k) => !hidden[k]), true)[0];
    if (!hit) return -1;
    let obj: import("three").Object3D | null = hit.object;
    while (obj && !groups.includes(obj as import("three").Group)) obj = obj.parent;
    return obj ? groups.indexOf(obj as import("three").Group) : -1;
  };

  // shelf hover state
  const hov = new Array(N).fill(0);
  let target = -1;
  const move = (e: PointerEvent) => {
    if (mode !== "shelf") return;
    const i = pick(e);
    target = i;
    canvas.style.cursor = i >= 0 ? "pointer" : "default";
  };
  const up = (e: PointerEvent) => {
    if (mode !== "shelf") return;
    const i = pick(e);
    if (i >= 0) o.onPick?.(i, originFor(i));
  };
  const leave = () => { target = -1; };
  canvas.addEventListener("pointermove", move);
  canvas.addEventListener("pointerup", up);
  canvas.addEventListener("pointerleave", leave);

  let visible = true;
  const io = new IntersectionObserver((es) => { visible = es[es.length - 1].isIntersecting; });
  io.observe(stage);

  // Shelf entrance: once the shelf is scrolled into view, all its books fade in together.
  const startIo = new IntersectionObserver(
    (es) => {
      if (es.some((e) => e.isIntersecting)) {
        canvas.style.opacity = "1";
        startIo.disconnect();
      }
    },
    { threshold: 0.25 }
  );
  if (mode === "shelf") {
    if (reduced) canvas.style.opacity = "1";
    else {
      canvas.style.opacity = "0";
      canvas.style.transition = "opacity 1.2s cubic-bezier(.22,1,.36,1)";
      startIo.observe(stage);
    }
  }

  let rafId = 0;
  let last = performance.now();
  let alive = true;
  let tipKey = "";
  const frame = (now: number) => {
    if (!alive) return;
    rafId = requestAnimationFrame(frame);
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    if (!visible) return;
    fit();

    if (mode === "scroll") {
      const BH = H / 1.34; // leaves room under the book for its shadow
      const p = clamp(o.getProgress ? o.getProgress() : 1);
      // 90deg (spine) -> 18deg -> 8deg (cover), then it rests
      const a = p < 0.55 ? lerp(90, 18, ease(p / 0.55)) : lerp(18, 8, ease((p - 0.55) / 0.45));
      const sec = now / 1000;
      const bob = reduced ? 0 : Math.sin(sec * 1.1) * 6; // 6px drift
      const breathe = reduced ? 4 : 4 + 1.5 * Math.sin(sec * 1.3); // rotateX 4 +/- 1.5deg
      const g = groups[0];
      g.position.set(0, bob, 0);
      g.rotation.set(rad(breathe), rad(a), 0);
      g.scale.setScalar(BH / preps[0].h);
      g.visible = !hidden[0];
      const bw = BH * MR0, t = BH * thick[0];
      const foot = bw * Math.abs(Math.cos(rad(a))) + t * Math.abs(Math.sin(rad(a)));
      placeShadow(0, BH, foot, -BH / 2, 0);
    } else {
      const BH = clamp(window.innerWidth * 0.19, 150, 250); // --bh: clamp(150px, 19vw, 250px)
      const floorY = OY - (H - SHELF_LIP); // world y that lands on the board's top edge at z = 0
      const gap = BH * 0.04;
      const footAt = (i: number, ang: number) => {
        const bhs = BH * sizeK[i];
        return bhs * preps[i].mr * Math.abs(Math.cos(rad(ang))) + bhs * thick[i] * Math.abs(Math.sin(rad(ang)));
      };
      const widths: number[] = [];
      groups.forEach((_, i) => {
        const goal = target === i ? 1 : 0;
        hov[i] = reduced ? goal : hov[i] + (goal - hov[i]) * (1 - Math.exp(-dt * 5));
        if (Math.abs(goal - hov[i]) < 0.001) hov[i] = goal;
        const w = lerp(footAt(i, REST), footAt(i, OUT), ease(hov[i])) + gap; // neighbours make room
        widths.push(w);
      });
      let acc = BH * 0.32; // leave room on the left so a pulled-out first book is never cut by the canvas edge
      groups.forEach((g, i) => {
        const e = ease(hov[i]);
        const bhs = BH * sizeK[i];
        const cx = acc + widths[i] / 2;
        acc += widths[i];
        const leaning = false; // every book stands the same (no tilted last book)
        // pull-out: up 12% of its height, forward 32%, turned to 14deg (see header)
        g.position.set(cx - W / 2 + (leaning ? -0.04 * bhs * preps[i].mr * (1 - e) : 0), floorY + e * 0.12 * bhs, e * 0.32 * bhs);
        g.rotation.set(0, rad(lerp(REST, OUT, e)), leaning ? rad(-5) * (1 - e) : 0);
        g.scale.setScalar(bhs / preps[i].h);
        g.visible = !hidden[i];
        placeShadow(i, bhs, footAt(i, lerp(REST, OUT, e)), floorY, e);
      });

      // tooltip follows the hovered book
      if (o.onTip) {
        const t = target;
        if (t >= 0 && hov[t] > 0.35 && !hidden[t]) {
          const r = localRect(groups[t]);
          const x = Math.round((r.x0 + r.x1) / 2), y = Math.round(r.y0);
          const k = `${t}:${x}:${y}`;
          if (k !== tipKey) { tipKey = k; o.onTip({ index: t, x, y }); }
        } else if (tipKey !== "") {
          tipKey = "";
          o.onTip(null);
        }
      }
    }
    renderer.render(scene, cam);
  };
  rafId = requestAnimationFrame(frame);

  return {
    originFor,
    dispose: () => {
      alive = false;
      cancelAnimationFrame(rafId);
      window.removeEventListener("resize", fit);
      canvas.removeEventListener("pointermove", move);
      canvas.removeEventListener("pointerup", up);
      canvas.removeEventListener("pointerleave", leave);
      io.disconnect();
      startIo.disconnect();
      pmrem.dispose();
      softTex.dispose();
      coreTex.dispose();
      shadowGeo.dispose();
      shadows.forEach(({ soft, core }) => {
        (soft.material as import("three").Material).dispose();
        (core.material as import("three").Material).dispose();
      });
      renderer.dispose();
    },
  };
}
