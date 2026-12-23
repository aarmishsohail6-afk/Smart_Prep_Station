/* Real 3D study products (the uploaded GLB models), rendered with three.js into an offscreen
   WebGL canvas that main.js composites into its 2D frame. Pure function of the pose it is given. */
import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.181.2/build/three.module.js';
import { GLTFLoader } from 'https://cdn.jsdelivr.net/npm/three@0.181.2/examples/jsm/loaders/GLTFLoader.js';
import { RoomEnvironment } from 'https://cdn.jsdelivr.net/npm/three@0.181.2/examples/jsm/environments/RoomEnvironment.js';
import { mergeGeometries } from 'https://cdn.jsdelivr.net/npm/three@0.181.2/examples/jsm/utils/BufferGeometryUtils.js';

const W = 1920, H = 1080, F = 1800;
const OPT = { aa: true, aniso: true, phys: true, env: true };
const SRC = ['/models/past-papers-bundle.glb', '/models/expert-notes-bundle.glb', '/models/slos-bundle.glb'];
/* model bbox (metres): x -0.0021..0.148, y 0..0.209, z -0.00505..0.00505 */
const BB = { min: [-0.0021, 0, -0.00505], max: [0.148, 0.209, 0.00505] };
const S = 380 / (BB.max[1] - BB.min[1]);
const CEN = [(BB.min[0] + BB.max[0]) / 2, (BB.min[1] + BB.max[1]) / 2, (BB.min[2] + BB.max[2]) / 2];
const NAT = [(BB.max[0] - BB.min[0]) * S, 380, (BB.max[2] - BB.min[2]) * S];

function done() { if (window.__spsBooksReady) window.__spsBooksReady(); }

try {
  const canvas = document.createElement('canvas'); canvas.width = W; canvas.height = H;
  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: OPT.aa, preserveDrawingBuffer: true, premultipliedAlpha: true });
  renderer.setPixelRatio(1); renderer.setSize(W, H, false);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.NeutralToneMapping; renderer.toneMappingExposure = 1.0;
  renderer.setClearColor(0x000000, 0);

  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  if (OPT.env) scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environmentIntensity = 0.6;
  scene.add(new THREE.HemisphereLight(0xfff6ea, 0xcfbfa8, 1.1));
  const key = new THREE.DirectionalLight(0xfff1e0, 1.9); key.position.set(-0.35, 0.75, 0.55); scene.add(key);
  const fill = new THREE.DirectionalLight(0xffffff, 0.35); fill.position.set(0.7, -0.15, 0.6); scene.add(fill);

  const camera = new THREE.PerspectiveCamera(2 * Math.atan(540 / F) * 180 / Math.PI, W / H, 20, 20000);
  camera.position.set(0, 0, 0); camera.lookAt(0, 0, -1); camera.updateMatrixWorld(true);

  const norm = new THREE.Matrix4().makeScale(S, -S, -S).multiply(new THREE.Matrix4().makeTranslation(-CEN[0], -CEN[1], -CEN[2]));
  const books = [];

  let PB = null;
  function stripeTex(along) {
    const n = 380, c = document.createElement('canvas'); c.width = along === 'u' ? n : 4; c.height = along === 'u' ? 4 : n;
    const g = c.getContext('2d'); let seed = 11;
    const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
    for (let i = 0; i < n; i++) {
      const v = 226 + rnd() * 22 - (i % 2) * 6, col = `rgb(${v | 0},${(v * 0.965) | 0},${(v * 0.9) | 0})`;
      g.fillStyle = col; if (along === 'u') g.fillRect(i, 0, 1, 4); else g.fillRect(0, i, 4, 1);
    }
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.generateMipmaps = true; t.anisotropy = 4; return t;
  }
  function pageBlock() {
    if (!PB) {
      const geo = new THREE.BoxGeometry(0.1459, 0.2068, 0.0095);
      const mU = new THREE.MeshStandardMaterial({ map: stripeTex('u'), roughness: 0.9, metalness: 0 });
      const mV = new THREE.MeshStandardMaterial({ map: stripeTex('v'), roughness: 0.9, metalness: 0 });
      const mF = new THREE.MeshStandardMaterial({ color: 0xe9e2d4, roughness: 0.9, metalness: 0 });
      PB = { geo, mats: [mU, mU, mV, mV, mF, mF] };
    }
    const m = new THREE.Mesh(PB.geo, PB.mats); m.matrixAutoUpdate = false; m.frustumCulled = false;
    m.matrix.makeTranslation(0.0008 + 0.1459 / 2, 0.0011 + 0.2068 / 2, 0); return m;
  }
  function prep(gltf) {
    const root = gltf.scene; root.updateMatrixWorld(true);
    const groups = new Map();
    root.traverse((o) => {
      if (!o.isMesh) return;
      const pm = /Page_(\d+)/.exec(o.name || '');
      if (pm) return; /* 190 stacked page sheets -> one textured page block (same look, far cheaper to draw) */
      const m = o.material; const g = o.geometry.clone(); g.applyMatrix4(o.matrixWorld);
      if (!groups.has(m)) groups.set(m, []); groups.get(m).push(g);
    });
    const holder = new THREE.Group(); holder.matrixAutoUpdate = false;
    const inner = new THREE.Group(); inner.matrixAutoUpdate = false; inner.matrix.copy(norm); holder.add(inner);
    for (const [mat, list] of groups) {
      const keys = Object.keys(list[0].attributes).filter((k) => list.every((g) => g.attributes[k]));
      list.forEach((g) => { Object.keys(g.attributes).forEach((k) => { if (!keys.includes(k)) g.deleteAttribute(k); }); });
      const merged = list.length > 1 ? mergeGeometries(list, false) : list[0];
      let material = mat;
      if (/Plastic/i.test(mat.name)) {
        material = new THREE.MeshPhysicalMaterial({ color: 0xffffff, metalness: 0, roughness: 0.14, transparent: true, opacity: 0.1, depthWrite: false, side: THREE.DoubleSide, envMapIntensity: 1.4 });
      } else {
        material.side = THREE.DoubleSide;
        if (material.map && OPT.aniso) { material.map.anisotropy = renderer.capabilities.getMaxAnisotropy(); }
      }
      const mesh = new THREE.Mesh(merged, material); mesh.matrixAutoUpdate = false; mesh.frustumCulled = false;
      mesh.renderOrder = material.transparent ? 2 : 0;
      inner.add(mesh);
    }
    inner.add(pageBlock());
    holder.visible = false; scene.add(holder);
    return holder;
  }

  /* A = [ex(3), ey(3), ez(3), o(3)]: model-natural-px book space -> main.js view space (y down, camera at z=-F). */
  function renderBook(i, A, cam2, rect) {
    for (let k = 0; k < books.length; k++) books[k].visible = k === i;
    const b = books[i];
    b.matrix.set(
      A[0], A[3], A[6], A[9],
      -A[1], -A[4], -A[7], -A[10],
      -A[2], -A[5], -A[8], -(A[11] + F),
      0, 0, 0, 1);
    b.matrixWorldNeedsUpdate = true;
    const z = cam2.z;
    camera.setViewOffset(W, H, cam2.fx - 960 / z, cam2.fy - 540 / z, W / z, H / z);
    renderer.setScissorTest(true);
    renderer.setScissor(rect[0], H - rect[1] - rect[3], rect[2], rect[3]);
    renderer.setViewport(0, 0, W, H);
    renderer.render(scene, camera);
    renderer.setScissorTest(false);
    return canvas;
  }

  const loader = new GLTFLoader();
  Promise.all(SRC.map((src) => new Promise((res, rej) => {
    if (typeof src === 'string' && src.indexOf('data:') !== 0) loader.load(src, res, undefined, rej);
    else { const bin = atob(src.slice(src.indexOf(',') + 1)); const u8 = new Uint8Array(bin.length); for (let q = 0; q < bin.length; q++) u8[q] = bin.charCodeAt(q); loader.parse(u8.buffer, '', res, rej); }
  }))).then((list) => {
    list.forEach((g) => books.push(prep(g)));
    /* warm up: compile shaders once */
    const I = [1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0];
    for (let k = 0; k < books.length; k++) renderBook(k, I, { z: 1, fx: 960, fy: 540 }, [0, 0, W, H]);
    window.SPS_GL = { renderBook, NAT };
    if (window.SPS && window.SPS.rerender) window.SPS.rerender();
    done();
  }).catch((e) => { console.error('books3d', e); window.SPS_GL_ERROR = String(e); done(); });
} catch (e) { console.error('books3d', e); window.SPS_GL_ERROR = String(e); done(); }
