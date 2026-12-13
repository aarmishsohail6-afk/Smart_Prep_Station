// One shared download of /models/book.glb. It starts as soon as the shop shell mounts, so by the
// time a 3D stage is ready the bytes are usually already here and each stage only has to parse.
let buf: Promise<ArrayBuffer> | null = null;

export function prefetchBookModel(): Promise<ArrayBuffer> {
  if (!buf) {
    buf = fetch("/models/book.glb").then((r) => {
      if (!r.ok) throw new Error(`book.glb ${r.status}`);
      return r.arrayBuffer();
    });
    buf.catch(() => {
      buf = null; // allow a retry on the next mount
    });
  }
  return buf;
}

import type { GLTF } from "three/examples/jsm/loaders/GLTFLoader.js";

type Loader = { parse: (d: ArrayBuffer, path: string, ok: (g: GLTF) => void, err?: (e: unknown) => void) => void };

/** same result as `new GLTFLoader().loadAsync("/models/book.glb")`, minus the second download */
export async function loadBookGltf(loader: Loader): Promise<GLTF> {
  const data = await prefetchBookModel();
  return new Promise((res, rej) => loader.parse(data.slice(0), "/models/", res, rej));
}
