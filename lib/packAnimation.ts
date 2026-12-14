/**
 * "Packing your order" scene (box part): a kraft box opens, the bought books slide in, the flaps fold
 * shut, white "Smart Prep Station" tape seals it, then the box slides to the left (room for the receipt).
 *
 * Everything is a pure function of time (`render(t)`), so the overlay can play, pause or jump to the
 * end with no state to untangle. The WebGL renderer, textures and book model are created once and
 * shared; `preparePack(items)` builds the per-order scene ahead of time so "Place order" only starts
 * the clock.
 */
import { loadBookGltf } from "@/lib/bookModel";
import type * as TT from "three";

type THREE = typeof import("three");

export interface PackItem {
  /** cover image url (cart item image) */
  image?: string;
  name?: string;
}

export interface PackController {
  /** length of the box sequence in seconds */
  duration: number;
  /** caption shown under the scene for a given time */
  caption: (t: number) => string;
  mount: (host: HTMLElement) => void;
  unmount: () => void;
  render: (t: number) => void;
  dispose: () => void;
}

/* ───────────────────────── dimensions (1 unit ≈ 1 cm) ───────────────────────── */
const L = 32; // box length (x) – the tape runs along this
const W = 26; // box width  (z)
const H = 13; // box height (y)
const T = 0.35; // cardboard thickness
const FLAP_OPEN_MAJOR = (122 * Math.PI) / 180;
const FLAP_OPEN_MINOR = (104 * Math.PI) / 180;
const BOOK_LONG = 21; // longest book edge in scene units
const BOOK_THICK_K = 2.0; // thicken the slim shelf model so a stack reads as books
const MAX_BOOKS = 6;
const TAPE_W = 4.4;
const TAPE_DROP = 7.5; // how far the tape wraps down each end wall
const YAW_START = -0.4;
const YAW_END = -0.2;
const FOV = 28;
const SLIDE_LEFT = -24; // final x of the box

/** timeline (seconds) */
const T_DROP = [0, 0.9];
const T_OPEN_MINOR = [0.7, 1.5];
const T_OPEN_MAJOR = [1.0, 1.9];
const T_BOOKS = 2.1;
const T_CLOSE_MINOR = [0, 0.8]; // offsets from closeAt
const T_CLOSE_MAJOR = [0.5, 1.4];
const T_TAPE_LEN = 1.5;
const T_SLIDE_LEN = 1.4;
const T_END_HOLD = 0.6;

/* ───────────────────────── easing helpers ───────────────────────── */
const clamp = (v: number, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const seg = (t: number, a: number, b: number) => clamp((t - a) / (b - a));
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
const inOut = (k: number) => (k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2);
const outCubic = (k: number) => 1 - Math.pow(1 - k, 3);
const inCubic = (k: number) => k * k * k;
const outBack = (k: number, s = 1.1) => 1 + (s + 1) * Math.pow(k - 1, 3) + s * Math.pow(k - 1, 2);

/* ───────────────────────── shared (built once) ───────────────────────── */
interface Shared {
  THREE: THREE;
  renderer: TT.WebGLRenderer;
  canvas: HTMLCanvasElement;
  env: TT.Texture;
  kraft: TT.CanvasTexture;
  book: TT.Object3D;
  tape: TT.CanvasTexture;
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

async function buildShared(): Promise<Shared> {
  const [THREE, { GLTFLoader }, { RoomEnvironment }] = await Promise.all([
    import("three"),
    import("three/examples/jsm/loaders/GLTFLoader.js"),
    import("three/examples/jsm/environments/RoomEnvironment.js"),
  ]);

  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "high-performance" });
  renderer.setClearColor(0x000000, 0);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.localClippingEnabled = true;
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

  // white packing tape with brand text
  const t = canvas2d(1024, 128);
  t.g.fillStyle = "#f7f4ee";
  t.g.fillRect(0, 0, 1024, 128);
  t.g.fillStyle = "rgba(0,0,0,0.05)";
  t.g.fillRect(0, 0, 1024, 6);
  t.g.fillRect(0, 122, 1024, 6);
  t.g.fillStyle = "#3a2a1c";
  t.g.font = "700 46px 'Helvetica Neue', Arial, sans-serif";
  t.g.textAlign = "center";
  t.g.textBaseline = "middle";
  const label = "SMART PREP STATION";
  (t.g as unknown as { letterSpacing: string }).letterSpacing = "6px";
  t.g.fillText(label, 256, 66);
  t.g.fillText(label, 768, 66);
  const tape = new THREE.CanvasTexture(t.c);
  tape.colorSpace = THREE.SRGBColorSpace;
  tape.wrapS = THREE.RepeatWrapping;
  tape.anisotropy = 8;

  // soft contact shadow
  const b = canvas2d(256, 256);
  const gr = b.g.createRadialGradient(128, 128, 10, 128, 128, 128);
  gr.addColorStop(0, "rgba(60,40,20,0.38)");
  gr.addColorStop(1, "rgba(60,40,20,0)");
  b.g.fillStyle = gr;
  b.g.fillRect(0, 0, 256, 256);
  const blob = new THREE.CanvasTexture(b.c);

  const gltf = await loadBookGltf(new GLTFLoader());
  return { THREE, renderer, canvas, env, kraft, tape, blob, book: gltf.scene };
}

/* ───────────────────────── per-order scene ───────────────────────── */
export async function preparePack(items: PackItem[]): Promise<PackController> {
  const S = await preloadPackAssets();
  const { THREE: TH, renderer, canvas } = S;
  const list = (items.length ? items : [{}]).slice(0, MAX_BOOKS);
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

  const kraftMat = track(new TH.MeshStandardMaterial({ map: S.kraft, roughness: 0.92, metalness: 0 }));
  const innerMat = track(new TH.MeshStandardMaterial({ color: 0xa9804d, roughness: 1 }));
  const cube = (w: number, h: number, d: number, m: TT.Material) => {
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
  const bottom = cube(L, T, W, kraftMat);
  bottom.position.y = T / 2;
  const innerFloor = cube(L - 2 * T, 0.05, W - 2 * T, innerMat);
  innerFloor.position.y = T + 0.03;
  const wallZ = (s: number) => {
    const m = cube(L, H, T, kraftMat);
    m.position.set(0, H / 2, s * (W / 2 - T / 2));
    return m;
  };
  const wallX = (s: number) => {
    const m = cube(T, H, W - 2 * T, kraftMat);
    m.position.set(s * (L / 2 - T / 2), H / 2, 0);
    return m;
  };
  box.add(bottom, innerFloor, wallZ(1), wallZ(-1), wallX(1), wallX(-1));

  const flapMat = track(new TH.MeshStandardMaterial({ map: S.kraft, roughness: 0.92, color: 0xf0dcc0 }));
  const mkFlap = (w: number, d: number) => {
    const m = cube(w, T, d, flapMat);
    return m;
  };
  const majorD = W / 2 - 0.05;
  const minorD = W / 2 - T - 0.1;
  const major = (s: number) => {
    const g = new TH.Group();
    g.position.set(0, H + T, s * (W / 2));
    const m = mkFlap(L - 0.1, majorD);
    m.position.set(0, T / 2, -s * (majorD / 2));
    g.add(m);
    box.add(g);
    return g;
  };
  const minor = (s: number) => {
    const g = new TH.Group();
    g.position.set(s * (L / 2), H, 0);
    const m = mkFlap(minorD, W - 2 * T - 0.1);
    m.position.set(-s * (minorD / 2), T / 2, 0);
    g.add(m);
    box.add(g);
    return g;
  };
  const majorP = major(1), majorN = major(-1), minorP = minor(1), minorN = minor(-1);

  /* ── tape (three pieces drawn in sequence via clipping planes) ── */
  const DROP = TAPE_DROP;
  const tapeY = H + 2 * T + 0.06;
  const mkTape = (len: number, geo?: TT.BufferGeometry) => {
    const tex = S.tape.clone();
    tex.needsUpdate = true;
    tex.repeat.set(len / 26, 1);
    track(tex);
    const plane = new TH.Plane(new TH.Vector3(1, 0, 0), 1e3);
    const mat = track(
      new TH.MeshStandardMaterial({
        map: tex, roughness: 0.35, metalness: 0, side: TH.DoubleSide, clippingPlanes: [plane],
        polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2,
      }),
    );
    const mesh = new TH.Mesh(geo ?? track(new TH.PlaneGeometry(len, TAPE_W)), mat);
    mesh.receiveShadow = true;
    mesh.visible = false;
    box.add(mesh);
    return { mesh, plane };
  };
  const tapeA = mkTape(DROP, track(new TH.PlaneGeometry(TAPE_W, DROP)));
  tapeA.mesh.position.set(-(L / 2) - 0.06, tapeY - DROP / 2 - 0.0, 0);
  tapeA.mesh.rotation.y = -Math.PI / 2;
  tapeA.mesh.geometry.rotateZ(Math.PI / 2);
  const tapeB = mkTape(L);
  tapeB.mesh.rotation.x = -Math.PI / 2;
  tapeB.mesh.position.set(0, tapeY, 0);
  const tapeC = mkTape(DROP, track(new TH.PlaneGeometry(TAPE_W, DROP)));
  tapeC.mesh.position.set(L / 2 + 0.06, tapeY - DROP / 2, 0);
  tapeC.mesh.rotation.y = Math.PI / 2;
  tapeC.mesh.geometry.rotateZ(Math.PI / 2);
  // plane normals/constants are in world space; the box only translates in x, so we offset by box.x

  /* ── books ── */
  const book = S.book;
  const bb = new TH.Box3().setFromObject(book);
  const size = bb.getSize(new TH.Vector3());
  const center = bb.getCenter(new TH.Vector3());
  const dims = [size.x, size.y, size.z];
  const order = [0, 1, 2].sort((a, b) => dims[b] - dims[a]);
  const [aL, aM, aS] = order; // long, middle, short local axes
  const unit = [new TH.Vector3(1, 0, 0), new TH.Vector3(0, 1, 0), new TH.Vector3(0, 0, 1)];
  const cols: TT.Vector3[] = [new TH.Vector3(), new TH.Vector3(), new TH.Vector3()];
  cols[aL] = new TH.Vector3(1, 0, 0);
  cols[aS] = new TH.Vector3(0, 1, 0);
  cols[aM] = new TH.Vector3(0, 0, 1);
  const rot = new TH.Matrix4().makeBasis(cols[0], cols[1], cols[2]);
  if (rot.determinant() < 0) {
    cols[aM].multiplyScalar(-1);
    rot.makeBasis(cols[0], cols[1], cols[2]);
  }
  void unit;
  const s = BOOK_LONG / dims[aL];
  const bookL = BOOK_LONG;
  const bookD = dims[aM] * s;
  let bookT = dims[aS] * s * BOOK_THICK_K;
  bookT = Math.min(bookT, (H - 2.2) / n);
  const thickScale = bookT / (dims[aS] * s);

  const loader = new TH.TextureLoader();
  loader.setCrossOrigin("anonymous");

  const books: TT.Group[] = [];
  list.forEach((it, i) => {
    const holder = new TH.Group();
    const inner = new TH.Group();
    const model = book.clone(true);
    model.position.copy(center).multiplyScalar(-1);
    const orient = new TH.Group();
    orient.add(model);
    orient.quaternion.setFromRotationMatrix(rot);
    // scale along the *output* axes: x = long, z = middle, y = short (thickened)
    orient.scale.set(s, s * thickScale, s);
    inner.add(orient);
    holder.add(inner);
    model.traverse((o) => {
      const m = o as TT.Mesh;
      if (m.isMesh) m.castShadow = m.receiveShadow = true;
    });
    if (it.image) {
      const tex = loader.load(it.image, undefined, undefined, () => {});
      tex.colorSpace = TH.SRGBColorSpace;
      track(tex);
      const cover = new TH.Mesh(
        track(new TH.PlaneGeometry(bookD * 0.96, bookL * 0.96)),
        track(new TH.MeshStandardMaterial({ map: tex, roughness: 0.6, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1 })),
      );
      cover.quaternion
        .setFromAxisAngle(new TH.Vector3(0, 1, 0), -Math.PI / 2)
        .multiply(new TH.Quaternion().setFromAxisAngle(new TH.Vector3(1, 0, 0), -Math.PI / 2));
      cover.position.y = bookT / 2 + 0.02;
      holder.add(cover);
    }
    holder.visible = false;
    box.add(holder);
    books.push(holder);
    void i;
  });

  /* ── timeline ── */
  const slot = Math.min(0.55, 2.4 / n);
  const bookDur = 1.1;
  const booksEnd = T_BOOKS + (n - 1) * slot + bookDur;
  const closeAt = booksEnd + 0.25;
  const tapeAt = closeAt + T_CLOSE_MAJOR[1] + 0.25;
  const slideAt = tapeAt + T_TAPE_LEN + 0.35;
  const duration = slideAt + T_SLIDE_LEN + T_END_HOLD;

  const rest = (i: number) => T + 0.06 + bookT * (i + 0.5);

  const captionAt = (t: number) =>
    t < T_OPEN_MAJOR[1] ? "Getting your box ready…"
    : t < booksEnd ? "Packing your books…"
    : t < tapeAt ? "Closing the box…"
    : t < slideAt ? "Sealing it with care…"
    : "Ready to ship!";

  const render = (t: number) => {
    // drop-in
    const d = outBack(seg(t, T_DROP[0], T_DROP[1]), 0.7);
    box.position.y = lerp(26, 0, d) * (1 - 0) ;
    box.scale.setScalar(lerp(0.9, 1, outCubic(seg(t, 0, 0.7))));

    // slide to the left at the end
    const sl = inOut(seg(t, slideAt, slideAt + T_SLIDE_LEN));
    const boxX = lerp(0, SLIDE_LEFT, sl);
    box.position.x = boxX;
    blobMesh.position.x = boxX;
    blobMesh.material.opacity = seg(t, 0, 0.8);
    box.rotation.y = lerp(YAW_START, YAW_END, inOut(seg(t, 0, duration)));

    // flaps
    const oMin = outCubic(seg(t, T_OPEN_MINOR[0], T_OPEN_MINOR[1]));
    const oMaj = outBack(seg(t, T_OPEN_MAJOR[0], T_OPEN_MAJOR[1]), 0.6);
    const cMin = inOut(seg(t, closeAt + T_CLOSE_MINOR[0], closeAt + T_CLOSE_MINOR[1]));
    const cMaj = inOut(seg(t, closeAt + T_CLOSE_MAJOR[0], closeAt + T_CLOSE_MAJOR[1]));
    const minorA = FLAP_OPEN_MINOR * oMin * (1 - cMin);
    const majorA = FLAP_OPEN_MAJOR * oMaj * (1 - cMaj);
    minorP.rotation.z = -minorA;
    minorN.rotation.z = minorA;
    majorP.rotation.x = majorA;
    majorN.rotation.x = -majorA;

    // books: slide in horizontally above the rim, then settle down into the box
    books.forEach((g, i) => {
      const k = (t - (T_BOOKS + i * slot)) / bookDur;
      g.visible = k > 0;
      if (!g.visible) return;
      const slide = outCubic(seg(k, 0, 0.55));
      const drop = inCubic(seg(k, 0.5, 1));
      g.position.x = lerp(L * 1.9, 0, slide);
      g.position.y = lerp(H + bookL * 0.35, rest(i), drop) + Math.sin(slide * Math.PI) * 0;
      g.position.z = 0;
      g.rotation.y = lerp(0.18, 0, slide);
      g.rotation.z = lerp(0.06, 0, drop);
    });

    // tape
    const pT = inOut(seg(t, tapeAt, tapeAt + T_TAPE_LEN)) * (2 * DROP + L);
    const pa = clamp(pT / DROP);
    const pb = clamp((pT - DROP) / L);
    const pc = clamp((pT - DROP - L) / DROP);
    tapeA.mesh.visible = pa > 0;
    tapeB.mesh.visible = pb > 0;
    tapeC.mesh.visible = pc > 0;
    const top = tapeY + DROP * 0;
    // A: rises from bottom to top corner (keep y <= front)
    tapeA.plane.normal.set(0, -1, 0);
    tapeA.plane.constant = box.position.y + (top - DROP) + DROP * pa;
    // B: runs left to right (keep x <= front)
    // C: runs down the right end (keep y >= front)
    tapeC.plane.normal.set(0, 1, 0);
    tapeC.plane.constant = -(box.position.y + top - DROP * pc);
    // box has a yaw, so clip B along its own axis instead of world x
    const ang = box.rotation.y;
    const dirx = Math.cos(ang), dirz = -Math.sin(ang);
    tapeB.plane.normal.set(-dirx, 0, -dirz);
    tapeB.plane.constant = dirx * boxX + (-L / 2 + L * pb);
    // end-wall pieces: clip along the wall's vertical axis (unaffected by yaw)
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
    camera.position.set(-4, dist * 0.36, dist);
    camera.lookAt(-4, 6, 0);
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
    dispose() {
      ctl.unmount();
      disposables.forEach((d) => d.dispose());
      scene.clear();
    },
  };
  return ctl;
}
