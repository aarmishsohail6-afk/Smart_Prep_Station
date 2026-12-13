import { loadBookGltf } from "@/lib/bookModel";
// A single book that turns 360° by itself and can be dragged by hand. Same camera, lighting and
// model/cover handling as the landing page's "spin" stage (bookScene) and the catalogue tiles.

interface Opts {
  canvas: HTMLCanvasElement;
  stage: HTMLElement;
  /** the product's own .glb; falls back to /models/book.glb wearing the cover art */
  model?: string;
  cover?: string;
}

export async function mountSpin({ canvas, stage, model, cover }: Opts): Promise<() => void> {
  const THREE = await import("three");
  const { GLTFLoader } = await import("three/examples/jsm/loaders/GLTFLoader.js");
  const { RoomEnvironment } = await import("three/examples/jsm/environments/RoomEnvironment.js");

  const PERSP = 1100;
  const rad = (d: number) => (d * Math.PI) / 180;
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
  renderer.setClearColor(0x000000, 0);
  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environmentIntensity = 0.6;
  const key = new THREE.DirectionalLight(0xfff3e2, 1.6);
  key.position.set(-600, 700, 900);
  scene.add(key);
  const fill = new THREE.DirectionalLight(0xdfe8ff, 0.5);
  fill.position.set(700, 100, 500);
  scene.add(fill);
  const cam = new THREE.PerspectiveCamera();
  cam.position.z = PERSP;

  let scn: import("three").Object3D;
  let own = false;
  if (model) {
    try {
      scn = (await new GLTFLoader().loadAsync(model)).scene;
      own = true;
    } catch {
      scn = (await loadBookGltf(new GLTFLoader())).scene;
    }
  } else scn = (await loadBookGltf(new GLTFLoader())).scene;

  const box = new THREE.Box3().setFromObject(scn);
  const ctr = box.getCenter(new THREE.Vector3());
  const size = box.getSize(new THREE.Vector3());
  const hgt = size.y || 1;
  const MR = size.x / hgt || 0.708;

  const g = new THREE.Group();
  const m = scn.clone(true);
  m.position.set(-ctr.x, -ctr.y, -ctr.z);
  g.add(m);
  scene.add(g);
  if (!own && cover) {
    m.traverse((obj) => {
      const mesh = obj as import("three").Mesh;
      if (!mesh.isMesh || Array.isArray(mesh.material) || mesh.material.name !== "Cover_Print") return;
      const cm = (mesh.material as import("three").MeshPhysicalMaterial).clone();
      mesh.material = cm;
      new THREE.TextureLoader().load(cover, (t) => {
        t.colorSpace = THREE.SRGBColorSpace;
        t.flipY = false;
        t.anisotropy = 8;
        const img = t.image as HTMLImageElement;
        const k = Math.min(1, img.width / img.height / MR);
        t.repeat.set(k, 1);
        t.offset.set((1 - k) / 2, 0);
        cm.map = t;
        cm.needsUpdate = true;
      });
    });
  }

  let W = 0, H = 0, dpr = 0;
  const fit = () => {
    const w = stage.clientWidth || 300;
    const h = stage.clientHeight || 300;
    const d = Math.min(2, window.devicePixelRatio || 1);
    if (w === W && h === H && d === dpr) return;
    W = w; H = h; dpr = d;
    renderer.setPixelRatio(d);
    renderer.setSize(w, h, false);
    const n = 100;
    cam.projectionMatrix.makePerspective((-w / 2 * n) / PERSP, (w / 2 * n) / PERSP, (h / 2 * n) / PERSP, (-h / 2 * n) / PERSP, n, 4000);
    cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert();
  };
  fit();

  let ang = -24, vel = 0, drag = false, lx = 0;
  const down = (e: PointerEvent) => {
    drag = true; lx = e.clientX;
    try { canvas.setPointerCapture(e.pointerId); } catch {}
    canvas.style.cursor = "grabbing";
  };
  const move = (e: PointerEvent) => {
    if (!drag) return;
    vel = (e.clientX - lx) * 0.4;
    ang += vel;
    lx = e.clientX;
  };
  const up = () => { drag = false; canvas.style.cursor = "grab"; };
  canvas.style.cursor = "grab";
  canvas.style.touchAction = "pan-y";
  canvas.addEventListener("pointerdown", down);
  canvas.addEventListener("pointermove", move);
  canvas.addEventListener("pointerup", up);
  canvas.addEventListener("pointercancel", up);

  let visible = true;
  const io = new IntersectionObserver((es) => { visible = es[es.length - 1].isIntersecting; });
  io.observe(stage);

  let raf = 0, last = performance.now(), alive = true;
  const frame = (now: number) => {
    if (!alive) return;
    raf = requestAnimationFrame(frame);
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    if (!visible) return;
    fit();
    if (!drag) { vel *= 0.95; ang += vel + (!reduced && Math.abs(vel) < 0.3 ? 22 * dt : 0); } // full turn in ~16s
    g.rotation.y = rad(ang);
    g.scale.setScalar((H / 1.15) / hgt);
    renderer.render(scene, cam);
  };
  raf = requestAnimationFrame(frame);

  return () => {
    alive = false;
    cancelAnimationFrame(raf);
    canvas.removeEventListener("pointerdown", down);
    canvas.removeEventListener("pointermove", move);
    canvas.removeEventListener("pointerup", up);
    canvas.removeEventListener("pointercancel", up);
    io.disconnect();
    pmrem.dispose();
    renderer.dispose();
  };
}
