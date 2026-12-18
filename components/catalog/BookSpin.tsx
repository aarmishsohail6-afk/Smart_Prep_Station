"use client";

import { useEffect, useRef, useState } from "react";
import { mountSpin } from "./spinScene";

/** The product's 3D book, turning on its own; drag it to turn it by hand. */
export default function BookSpin({ model, cover, alt }: { model?: string; cover?: string; alt: string }) {
  const stage = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const [failed, setFailed] = useState(false);
  const [ready, setReady] = useState(false); // false while the model is still downloading

  useEffect(() => {
    const s = stage.current, c = canvas.current;
    if (!s || !c) return;
    let dead = false;
    setReady(false);
    setFailed(false);
    let off: (() => void) | null = null;
    mountSpin({ canvas: c, stage: s, model, cover })
      .then((f) => { if (dead) f(); else { off = f; setReady(true); } })
      .catch(() => !dead && setFailed(true));
    return () => { dead = true; off?.(); };
  }, [model, cover]);

  return (
    <div ref={stage} className="cb-spin" role="img" aria-label={`${alt} — drag to turn the book`}>
      {failed ? (
        cover ? <img src={cover} alt="" /> : null
      ) : (
        <>
          <canvas ref={canvas} style={{ opacity: ready ? 1 : 0, transition: "opacity .6s ease" }} />
          {!ready && <p className="cb-spin-load" role="status"><i />Loading 3D model…</p>}
        </>
      )}
    </div>
  );
}
