"use client";

import { useEffect, useRef, useState } from "react";
import { mountSpin } from "./spinScene";

/** The product's 3D book, turning on its own; drag it to turn it by hand. */
export default function BookSpin({ model, cover, alt }: { model?: string; cover?: string; alt: string }) {
  const stage = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const s = stage.current, c = canvas.current;
    if (!s || !c) return;
    let dead = false;
    let off: (() => void) | null = null;
    mountSpin({ canvas: c, stage: s, model, cover })
      .then((f) => (dead ? f() : (off = f)))
      .catch(() => !dead && setFailed(true));
    return () => { dead = true; off?.(); };
  }, [model, cover]);

  return (
    <div ref={stage} className="cb-spin" role="img" aria-label={`${alt} — drag to turn the book`}>
      {failed ? (cover ? <img src={cover} alt="" /> : null) : <canvas ref={canvas} />}
    </div>
  );
}
