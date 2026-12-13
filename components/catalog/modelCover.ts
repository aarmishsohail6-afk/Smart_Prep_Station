import { useEffect, useState } from "react";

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
