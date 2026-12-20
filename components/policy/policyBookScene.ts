/**
 * Three.js scene for the policy book.
 *
 * - Re-uses /models/book.glb (the same model as the landing hero) and re-themes
 *   it at load time to the brand palette: Abyss Indigo cover, Silver Lilac
 *   pages, Lime Laser spine + padlocks.
 * - The cover is a canvas texture, so every policy gets its own "X Policy" cover.
 * - Two leather straps with padlocks hold the book shut. Opening plays:
 *   shackles pop -> padlocks drop -> straps slide off -> cover swings open ->
 *   pages fan out to the left.
 * - The book never follows the cursor and never changes place: it only opens and closes
 *   (page turning is done by the HTML pages that sit on top of it).
 * - The camera uses the same CSS-style perspective as the landing hero
 *   (1 model unit at z = 0 == 1 CSS pixel), which is what lets the HTML text
 *   pages sit exactly on top of the 3D pages once the book is open.
 */
import type * as T from "three";

export const MODEL = {
  W: 0.148, // cover width
  H: 0.209, // cover height
  CX: 0.074,
  CY: 0.1045,
  PX0: 0.0008, // page block, x from the spine
  PX1: 0.1465,
  PY0: 0.0012,
  PY1: 0.2079,
} as const;

const PERSP = 1100;
const FLIP_PAGES = 95; // pages that turn to the left stack (of 190)

export interface BookLayout {
  W: number;
  H: number;
  /** Narrow screens show one page at a time. */
  single: boolean;
  closedBH: number;
  openBH: number;
  /** Horizontal spine offset (px from stage centre) once the book is open. */
  openShiftPx: number;
}

export function computeLayout(W: number, H: number): BookLayout {
  const single = W < 860;
  const pageRatio = (MODEL.PX1 - MODEL.PX0) / MODEL.H; // page width / book height
  const coverRatio = MODEL.W / MODEL.H;
  if (single) {
    const m = 12;
    const openBH = Math.max(200, Math.min(H * 0.95, (W - m * 2) / pageRatio));
    const pageW = pageRatio * openBH;
    const spine = (W - pageW) / 2 - (MODEL.PX0 / MODEL.H) * openBH;
    const closedBH = Math.max(180, Math.min(H * 0.8, (W - 70) / coverRatio, openBH));
    return { W, H, single, closedBH, openBH, openShiftPx: spine - W / 2 };
  }
  const openBH = Math.max(240, Math.min(H * 0.93, (W - 150) / (2 * coverRatio)));
  const closedBH = Math.max(220, Math.min(H * 0.86, openBH * 1.04));
  return { W, H, single, closedBH, openBH, openShiftPx: 0 };
}

export interface CoverSpec {
  lines: [string, string];
  blurb: string;
  index: number;
  total: number;
}

export interface PolicyBookScene {
  setLayout(l: BookLayout): void;
  setCover(spec: CoverSpec): Promise<void>;
  /** Straps and padlocks come off, the cover swings open, the pages fan out. */
  open(): Promise<void>;
  /** Pages fan back, the cover closes, the padlocks are fastened again. */
  close(): Promise<void>;
  dispose(): void;
}

interface Opts {
  /** called whenever the cover angle changes (0 = shut, 1 = fully open); lets the HTML pages sit under / over the cover */
  onCover?: (c: number) => void;
  /** true once the caller has given up on this start-up (e.g. React strict-mode remount) */
  isCancelled?: () => boolean;
  canvas: HTMLCanvasElement;
  stage: HTMLElement;
  layout: BookLayout;
  reduced: boolean;
}

type Key = "shackle" | "drop" | "band" | "cover" | "fan" | "open";
type Ease = (t: number) => number;
interface Track {
  key: Key;
  to: number;
  delay: number;
  dur: number;
  ease: Ease;
}

const clamp = (v: number, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const rad = (d: number) => (d * Math.PI) / 180;
const E = {
  lin: (t: number) => t,
  in2: (t: number) => t * t,
  out3: (t: number) => 1 - Math.pow(1 - t, 3),
  io3: (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2),
};

/* ---------------------------------------------------------------- cover art */

const PALETTE = {
  abyss: "#9c4a2f", // rust cover
  abyssDeep: "#5f2a1a",
  card: "#7d3a24",
  raised: "#7d3a24",
  lilac: "#f6efe2", // cream text
  lilacMuted: "#e3cdae",
  lime: "#e6cfa6", // oak accent
};

async function drawCover(spec: CoverSpec): Promise<HTMLCanvasElement> {
  const cw = 1024;
  const ch = 1446; // same aspect as the cover (0.148 / 0.209)
  const canvas = document.createElement("canvas");
  canvas.width = cw;
  canvas.height = ch;
  const ctx = canvas.getContext("2d")!;

  const css = (name: string, fb: string) =>
    getComputedStyle(document.documentElement).getPropertyValue(name).trim() || fb;
  const serif = css("--font-newsreader", "Georgia, serif");
  const sans = css("--font-inter", "system-ui, sans-serif");
  const mono = css("--font-space-mono", "ui-monospace, monospace");
  try {
    await Promise.all([
      document.fonts.load(`italic 300 120px ${serif}`),
      document.fonts.load(`italic 400 120px ${serif}`),
      document.fonts.load(`600 24px ${sans}`),
      document.fonts.load(`400 24px ${sans}`),
      document.fonts.load(`400 24px ${mono}`),
    ]);
  } catch {
    /* fall back to whatever is available */
  }

  // base
  const bg = ctx.createLinearGradient(0, 0, cw, ch);
  bg.addColorStop(0, "#b95d3b");
  bg.addColorStop(0.42, "#9c4a2f");
  bg.addColorStop(1, PALETTE.abyssDeep);
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, cw, ch);

  const glow = ctx.createRadialGradient(cw * 0.28, ch * 0.16, 0, cw * 0.28, ch * 0.16, cw * 0.95);
  glow.addColorStop(0, "rgba(255,236,210,0.22)");
  glow.addColorStop(1, "rgba(255,236,210,0)");
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, cw, ch);

  // ruled-notebook hairlines
  ctx.strokeStyle = "rgba(255,236,210,0.07)";
  ctx.lineWidth = 2;
  for (let y = 150; y < ch - 120; y += 48) {
    ctx.beginPath();
    ctx.moveTo(110, y);
    ctx.lineTo(cw - 110, y);
    ctx.stroke();
  }

  // hinge groove next to the spine
  const hinge = ctx.createLinearGradient(0, 0, 120, 0);
  hinge.addColorStop(0, "rgba(48,18,8,0.5)");
  hinge.addColorStop(0.55, "rgba(48,18,8,0.12)");
  hinge.addColorStop(1, "rgba(48,18,8,0)");
  ctx.fillStyle = hinge;
  ctx.fillRect(0, 0, 120, ch);

  // frame + lime corner marks
  const inset = 64;
  ctx.strokeStyle = "rgba(246,239,226,0.38)";
  ctx.lineWidth = 2;
  ctx.strokeRect(inset, inset, cw - inset * 2, ch - inset * 2);
  ctx.strokeStyle = "rgba(246,239,226,0.16)";
  ctx.strokeRect(inset + 14, inset + 14, cw - (inset + 14) * 2, ch - (inset + 14) * 2);
  ctx.strokeStyle = PALETTE.lime;
  ctx.lineWidth = 6;
  ctx.lineCap = "square";
  const tick = 46;
  const corners: [number, number, number, number][] = [
    [inset, inset, 1, 1],
    [cw - inset, inset, -1, 1],
    [inset, ch - inset, 1, -1],
    [cw - inset, ch - inset, -1, -1],
  ];
  for (const [x, y, sx, sy] of corners) {
    ctx.beginPath();
    ctx.moveTo(x + sx * tick, y);
    ctx.lineTo(x, y);
    ctx.lineTo(x, y + sy * tick);
    ctx.stroke();
  }

  const spaced = (text: string, x: number, y: number, gap: number, align: "left" | "right" | "center") => {
    const chars = Array.from(text);
    const widths = chars.map((c) => ctx.measureText(c).width);
    const total = widths.reduce((a, b) => a + b, 0) + gap * (text.length - 1);
    let cx = align === "left" ? x : align === "right" ? x - total : x - total / 2;
    ctx.textAlign = "left";
    chars.forEach((c, i) => {
      ctx.fillText(c, cx, y);
      cx += widths[i] + gap;
    });
  };

  ctx.textBaseline = "alphabetic";
  // kicker
  ctx.fillStyle = PALETTE.lilac;
  ctx.font = `600 25px ${sans}`;
  spaced("SMART PREP STATION", 132, 176, 8, "left");
  ctx.fillStyle = PALETTE.lime;
  ctx.font = `400 26px ${mono}`;
  const idx = `${String(spec.index + 1).padStart(2, "0")} / ${String(spec.total).padStart(2, "0")}`;
  spaced(idx, cw - 132, 176, 3, "right");

  // title (fit to the width, lime accent on the second line)
  const maxW = cw - 264;
  let fs = 214;
  const fit = (size: number) => {
    ctx.font = `italic 300 ${size}px ${serif}`;
    return Math.max(...spec.lines.map((l) => ctx.measureText(l).width));
  };
  while (fs > 90 && fit(fs) > maxW) fs -= 6;
  ctx.font = `italic 300 ${fs}px ${serif}`;
  ctx.textAlign = "left";
  const baseY = ch * 0.43;
  ctx.fillStyle = "#fbf8f1";
  ctx.fillText(spec.lines[0], 132, baseY);
  ctx.fillStyle = PALETTE.lime;
  ctx.fillText(spec.lines[1], 132, baseY + fs * 0.98);

  // rule + blurb
  const ruleY = baseY + fs * 0.98 + 64;
  ctx.fillStyle = PALETTE.lime;
  ctx.fillRect(132, ruleY, 96, 5);
  ctx.fillStyle = "rgba(246,239,226,0.88)";
  ctx.font = `400 31px ${sans}`;
  const words = spec.blurb.split(" ");
  let line = "";
  let ly = ruleY + 62;
  for (const w of words) {
    const test = line ? `${line} ${w}` : w;
    if (ctx.measureText(test).width > 560 && line) {
      ctx.fillText(line, 132, ly);
      line = w;
      ly += 44;
    } else line = test;
  }
  if (line) ctx.fillText(line, 132, ly);

  // footer
  ctx.fillStyle = PALETTE.lilacMuted;
  ctx.font = `600 22px ${sans}`;
  spaced("ACE YOUR EXAMS", 132, ch - 150, 7, "left");
  ctx.fillStyle = PALETTE.lime;
  ctx.fillRect(cw - 132 - 14, ch - 150 - 14, 14, 14);

  return canvas;
}

/* -------------------------------------------------------------------- scene */

export async function createPolicyBookScene(o: Opts): Promise<PolicyBookScene> {
  const THREE = await import("three");
  const { GLTFLoader } = await import("three/examples/jsm/loaders/GLTFLoader.js");
  const { RoomEnvironment } = await import("three/examples/jsm/environments/RoomEnvironment.js");
  const { RoundedBoxGeometry } = await import("three/examples/jsm/geometries/RoundedBoxGeometry.js");
  if (o.isCancelled?.()) throw new Error("cancelled");

  const { canvas, stage, reduced } = o;
  let layout = o.layout;

  const renderer = new THREE.WebGLRenderer({
    canvas,
    alpha: true,
    antialias: true,
    powerPreference: "high-performance",
  });
  renderer.setClearColor(0x000000, 0);
  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environment = envTex;
  (scene as unknown as { environmentIntensity: number }).environmentIntensity = 0.38;
  const key = new THREE.DirectionalLight(0xfff3e2, 1.25);
  key.position.set(-600, 700, 900);
  scene.add(key);
  const fill = new THREE.DirectionalLight(0xffe4c4, 0.3);
  fill.position.set(700, 100, 500);
  scene.add(fill);
  const rim = new THREE.DirectionalLight(0xd9a272, 0.35);
  rim.position.set(500, -200, -400);
  scene.add(rim);
  const cam = new THREE.PerspectiveCamera();
  cam.position.z = PERSP;

  const gltf = await new GLTFLoader().loadAsync("/models/book.glb");
  if (o.isCancelled?.()) {
    envTex.dispose();
    pmrem.dispose();
    renderer.dispose();
    renderer.forceContextLoss();
    throw new Error("cancelled");
  }
  const model = gltf.scene;
  const box = new THREE.Box3().setFromObject(model);
  const hgt = box.getSize(new THREE.Vector3()).y || MODEL.H;
  const ctrY = box.getCenter(new THREE.Vector3()).y;

  /* hierarchy:  O (scale / slide / tilt)  ->  G (spine offset)  ->  book (y-centre) */
  const O = new THREE.Group();
  const G = new THREE.Group();
  const book = new THREE.Group();
  book.position.y = -ctrY;
  book.add(model);
  G.add(book);
  O.add(G);
  scene.add(O);

  /* ---- re-theme the GLB materials to the brand palette ---- */
  const themed: Record<string, { color: string; rough?: number }> = {
    Cover_Back_White: { color: "#7d3a24", rough: 0.55 },
    Cover_Inner_Paper: { color: "#d8c3a3", rough: 0.85 },
    Tape_Grey_Cloth: { color: PALETTE.raised, rough: 0.7 },
    Paper_0: { color: "#F6EFE2" },
    Paper_1: { color: "#FAF5EA" },
    Paper_2: { color: "#F1E9DA" },
    Paper_3: { color: "#FCF8EF" },
    Paper_4: { color: "#EDE3D0" },
  };
  let printMat: T.MeshPhysicalMaterial | null = null;
  const nodes = new Map<string, T.Object3D>();
  model.traverse((obj) => {
    if (obj.name) nodes.set(obj.name, obj);
    const mesh = obj as T.Mesh;
    if (!mesh.isMesh || Array.isArray(mesh.material)) return;
    const m = mesh.material as T.MeshStandardMaterial;
    const t = themed[m.name];
    if (t) {
      m.color.set(t.color);
      if (t.rough !== undefined) m.roughness = t.rough;
    }
    if (m.name === "Cover_Print") {
      printMat = m as T.MeshPhysicalMaterial;
      m.color.set(0xffffff);
      m.roughness = 0.42;
    }
  });
  // oak spine tape
  const spine = nodes.get("Tape_Spine") as T.Mesh | undefined;
  if (spine && !Array.isArray(spine.material)) {
    const sm = (spine.material as T.MeshStandardMaterial).clone();
    sm.color.set(PALETTE.lime);
    sm.roughness = 0.5;
    sm.metalness = 0.1;
    spine.material = sm;
  }

  /* ---- pivots so the cover and pages hinge around the spine axis (x = 0, z = 0) ---- */
  const pivotOf = (node: T.Object3D) => {
    const p = new THREE.Group();
    node.parent?.remove(node);
    p.add(node);
    book.add(p);
    return p;
  };
  const frontPivot = pivotOf(nodes.get("Front_Cover")!);
  const pagePivots: T.Group[] = [];
  for (let i = 1; i <= FLIP_PAGES; i++) {
    const n = nodes.get(`Page_${String(i).padStart(3, "0")}`);
    if (n) pagePivots.push(pivotOf(n));
  }

  /* the 3D pages + back cover are hidden once the book lies open: the real (HTML) text pages show through instead */
  const insideNodes: T.Object3D[] = [];
  nodes.forEach((n, name) => {
    if (/^Page_\d+$/.test(name) || name === "Back_Cover" || name === "Tape_Back") insideNodes.push(n);
  });
  let insideHidden = false;
  let lastCover = -1;

  /* ---- clasps: leather strap + padlock, two of them ---- */
  interface Clasp {
    band: T.Group;
    lock: T.Group;
    shackle: T.Group;
    lock0: T.Vector3;
    shackleY0: number;
    bandMats: T.Material[];
    lockMats: T.Material[];
    idx: number;
  }
  const clasps: Clasp[] = [];
  const disposables: { dispose(): void }[] = [];
  const std = (p: T.MeshStandardMaterialParameters) => {
    const m = new THREE.MeshStandardMaterial({ transparent: true, ...p });
    disposables.push(m);
    return m;
  };
  const geo = <G2 extends T.BufferGeometry>(g: G2) => {
    disposables.push(g);
    return g;
  };

  const buildClasp = (yc: number, idx: number): Clasp => {
    const rig = new THREE.Group();
    rig.position.y = yc;

    const leather = std({ color: "#2a2521", roughness: 0.55, metalness: 0.05 });
    const stitch = std({ color: PALETTE.lime, roughness: 0.5 });
    const band = new THREE.Group();
    const bw = 0.0165; // strap height
    const t = 0.0011; // strap thickness
    const zCover = 0.00488 + 0.0001;
    const xIn = 0.1105;
    const xOut = MODEL.W + 0.0001 + t;
    const front = new THREE.Mesh(geo(new THREE.BoxGeometry(xOut - xIn, bw, t)), leather);
    front.position.set((xIn + xOut) / 2, 0, zCover + t / 2);
    const edgeLen = 2 * (zCover + t);
    const edge = new THREE.Mesh(geo(new THREE.BoxGeometry(t, bw, edgeLen)), leather);
    edge.position.set(MODEL.W + 0.0001 + t / 2, 0, 0);
    const back = front.clone();
    back.position.z = -front.position.z;
    band.add(front, edge, back);
    for (const dy of [-1, 1]) {
      const st = new THREE.Mesh(geo(new THREE.BoxGeometry(xOut - xIn - 0.006, 0.0005, 0.0002)), stitch);
      st.position.set((xIn + xOut) / 2 - 0.0005, dy * (bw / 2 - 0.0021), zCover + t + 0.0001);
      band.add(st);
    }
    rig.add(band);

    // padlock (body faces +z, shackle arches over the top)
    const lime = std({ color: PALETTE.lime, roughness: 0.34, metalness: 0.55 });
    const steel = std({ color: "#e6dccb", roughness: 0.22, metalness: 0.92 });
    const dark = std({ color: "#1c1815", roughness: 0.6 });
    const lock = new THREE.Group();
    const bodyW = 0.0148;
    const bodyH = 0.0108;
    const bodyD = 0.0046;
    const lx = 0.1245;
    const lz = zCover + t + bodyD / 2 + 0.0002;
    const bodyCY = -0.0016;
    lock.position.set(lx, bodyCY, lz);
    const body = new THREE.Mesh(
      geo(new RoundedBoxGeometry(bodyW, bodyH, bodyD, 4, 0.0014)),
      lime
    );
    const hole = new THREE.Mesh(geo(new THREE.CircleGeometry(0.0012, 20)), dark);
    hole.position.set(0, 0.0007, bodyD / 2 + 0.0001);
    const slot = new THREE.Mesh(geo(new THREE.BoxGeometry(0.00046, 0.0027, 0.0001)), dark);
    slot.position.set(0, -0.0015, bodyD / 2 + 0.0001);
    lock.add(body, hole, slot);

    const R = 0.0041;
    const tube = 0.00085;
    const legs = 0.0032;
    const shackle = new THREE.Group();
    const shackleY0 = bodyH / 2;
    shackle.position.set(R, shackleY0, 0); // pivot = right leg, in lock space
    const arch = new THREE.Mesh(geo(new THREE.TorusGeometry(R, tube, 10, 32, Math.PI)), steel);
    arch.position.set(-R, legs, 0);
    const legGeo = geo(new THREE.CylinderGeometry(tube, tube, legs + 0.0016, 10));
    const legR = new THREE.Mesh(legGeo, steel);
    legR.position.set(0, legs / 2 - 0.0008, 0);
    const legL = new THREE.Mesh(legGeo, steel);
    legL.position.set(-2 * R, legs / 2 - 0.0008, 0);
    shackle.add(arch, legR, legL);
    lock.add(shackle);
    rig.add(lock);

    book.add(rig);
    return {
      band,
      lock,
      shackle,
      lock0: lock.position.clone().add(new THREE.Vector3(0, 0, 0)),
      shackleY0,
      bandMats: [leather, stitch],
      lockMats: [lime, steel, dark],
      idx,
    };
  };
  clasps.push(buildClasp(MODEL.H * 0.27, 0), buildClasp(MODEL.H * 0.73, 1));
  // lock positions are relative to their rig (y handled by the rig); keep local copy
  clasps.forEach((c) => c.lock0.set(c.lock.position.x, c.lock.position.y, c.lock.position.z));

  const setOpacity = (mats: T.Material[], v: number) => {
    for (const m of mats) {
      if (m.opacity !== v) m.opacity = v;
    }
  };

  /* ---- state + tween engine ---- */
  const S: Record<Key, number> = {
    shackle: 0,
    drop: 0,
    band: 0,
    cover: 0,
    fan: 0,
    open: 0,
  };
  interface Active {
    t: number;
    total: number;
    tracks: (Track & { from: number; started: boolean })[];
    done: () => void;
  }
  const active: Active[] = [];
  const play = (tracks: Track[]): Promise<void> =>
    new Promise((resolve) => {
      active.push({
        t: 0,
        total: Math.max(...tracks.map((tr) => tr.delay + tr.dur)),
        tracks: tracks.map((tr) => ({ ...tr, from: 0, started: false })),
        done: resolve,
      });
    });
  const stepTweens = (dt: number) => {
    for (let i = active.length - 1; i >= 0; i--) {
      const a = active[i];
      a.t += reduced ? dt * 1000 : dt;
      for (const tr of a.tracks) {
        if (!tr.started && a.t >= tr.delay) {
          tr.started = true;
          tr.from = S[tr.key];
        }
        if (!tr.started) continue;
        const p = tr.dur <= 0 ? 1 : clamp((a.t - tr.delay) / tr.dur);
        S[tr.key] = tr.from + (tr.to - tr.from) * tr.ease(p);
      }
      if (a.t >= a.total) {
        for (const tr of a.tracks) S[tr.key] = tr.to;
        active.splice(i, 1);
        a.done();
      }
    }
  };

  /* ---- cover texture ---- */
  let coverTex: T.CanvasTexture | null = null;
  const setCover = async (spec: CoverSpec) => {
    const art = await drawCover(spec);
    const tex = new THREE.CanvasTexture(art);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.flipY = false;
    tex.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
    if (printMat) {
      printMat.map = tex;
      printMat.needsUpdate = true;
    }
    coverTex?.dispose();
    coverTex = tex;
  };

  /* ---- sizing ---- */
  let W = 0;
  let H = 0;
  let dpr = 0;
  const fit = () => {
    const w = stage.clientWidth || 800;
    const h = stage.clientHeight || 600;
    const d = Math.min(2, window.devicePixelRatio || 1);
    if (w === W && h === H && d === dpr) return;
    W = w;
    H = h;
    dpr = d;
    renderer.setPixelRatio(d);
    renderer.setSize(w, h, false);
    const n = 100;
    const ox = w / 2;
    const oy = h / 2;
    cam.projectionMatrix.makePerspective(
      (-ox * n) / PERSP,
      ((w - ox) * n) / PERSP,
      (oy * n) / PERSP,
      (-(h - oy) * n) / PERSP,
      n,
      4000
    );
    cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert();
  };
  fit();

  /* ---- per-frame pose (no pointer, no sway, no bobbing: the book stays where it is) ---- */
  const apply = () => {
    const e = S.open;
    const bh = layout.closedBH + (layout.openBH - layout.closedBH) * e;
    const sc = bh / hgt;
    O.scale.setScalar(sc);
    // tip the book towards the viewer while it swings open so the fanning pages read as
    // pages (not as flat vertical bands); level again once it lies flat
    const lift = Math.sin(Math.PI * clamp(S.open)) * rad(30);
    O.rotation.set(lift, rad(17) * (1 - e), 0);
    O.position.set(layout.openShiftPx * e, 0, 0);
    G.position.x = -MODEL.CX * (1 - e);

    frontPivot.rotation.y = -S.cover * Math.PI;
    const hide = S.open > 0.98;
    if (hide !== insideHidden) {
      insideHidden = hide;
      insideNodes.forEach((n) => (n.visible = !hide));
    }
    if (S.cover !== lastCover) {
      lastCover = S.cover;
      o.onCover?.(S.cover);
    }
    const K = pagePivots.length;
    for (let k = 0; k < K; k++) {
      const start = 0.55 * (k / Math.max(1, K - 1));
      const p = clamp((S.fan - start) / 0.45);
      pagePivots[k].rotation.y = -E.io3(p) * Math.PI;
    }

    for (const c of clasps) {
      const sh = clamp((S.shackle - c.idx * 0.12) / 0.88);
      const lift = E.out3(clamp(sh * 2)) * 0.0042;
      const swing = E.io3(clamp(sh * 2 - 1)) * rad(118);
      c.shackle.position.y = c.shackleY0 + lift;
      c.shackle.rotation.y = swing;

      const d = clamp((S.drop - c.idx * 0.1) / 0.9);
      c.lock.position.set(c.lock0.x, c.lock0.y - d * 0.085, c.lock0.z + d * 0.02);
      c.lock.rotation.z = d * 0.9 * (c.idx ? -1 : 1);
      const lo = 1 - clamp((d - 0.5) / 0.5);
      setOpacity(c.lockMats, lo);
      c.lock.visible = lo > 0.01;

      const b = clamp((S.band - c.idx * 0.1) / 0.9);
      c.band.position.x = b * 0.07;
      const bo = 1 - clamp((b - 0.55) / 0.45);
      setOpacity(c.bandMats, bo);
      c.band.visible = bo > 0.01;
    }
  };

  /* ---- render loop ---- */
  let visible = true;
  const io = new IntersectionObserver((es) => {
    visible = es[es.length - 1].isIntersecting;
  });
  io.observe(stage);
  let alive = true;
  let raf = 0;
  let last = performance.now();
  const frame = (now: number) => {
    if (!alive) return;
    raf = requestAnimationFrame(frame);
    const dt = clamp((now - last) / 1000, 0, 0.1);
    last = now;
    stepTweens(dt);
    if (!visible) return;
    fit();
    apply();
    renderer.render(scene, cam);
  };
  raf = requestAnimationFrame(frame);

  /* ---- public API ---- */
  return {
    setLayout(l) {
      layout = l;
    },
    setCover,
    open: () =>
      play([
        { key: "shackle", to: 1, delay: 0, dur: 0.4, ease: E.lin },
        { key: "drop", to: 1, delay: 0.3, dur: 0.5, ease: E.in2 },
        { key: "band", to: 1, delay: 0.62, dur: 0.5, ease: E.io3 },
        { key: "open", to: 1, delay: 0.75, dur: 0.9, ease: E.io3 },
        { key: "cover", to: 1, delay: 1.65, dur: 1.0, ease: E.io3 },
      ]),
    close: () =>
      play([
        { key: "cover", to: 0, delay: 0, dur: 1.0, ease: E.io3 },
        { key: "open", to: 0, delay: 1.0, dur: 0.9, ease: E.io3 },
        { key: "band", to: 0, delay: 1.7, dur: 0.45, ease: E.io3 },
        { key: "drop", to: 0, delay: 1.95, dur: 0.4, ease: E.out3 },
        { key: "shackle", to: 0, delay: 2.25, dur: 0.35, ease: E.lin },
      ]),
    dispose() {
      alive = false;
      cancelAnimationFrame(raf);
      io.disconnect();
      active.splice(0).forEach((a) => a.done());
      coverTex?.dispose();
      disposables.forEach((d) => d.dispose());
      model.traverse((obj) => {
        const mesh = obj as T.Mesh;
        if (!mesh.isMesh) return;
        mesh.geometry?.dispose();
        const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
        mats.forEach((m) => m.dispose());
      });
      envTex.dispose();
      pmrem.dispose();
      renderer.dispose();
      renderer.forceContextLoss();
    },
  };
}
