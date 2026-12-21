"use client";

import { useEffect, useRef, useState } from "react";
import { mountBooks, type BookOrigin, type SceneController, type SceneItem, type TipInfo } from "@/components/shop/bookScene";

export interface StageTip {
  eyebrow: string;
  title: string;
  meta: string;
}

interface BookStageProps {
  items: SceneItem[];
  mode: "shelf" | "scroll";
  /** accessible names (shelf) */
  labels?: string[];
  /** hover card content (shelf) */
  tips?: StageTip[];
  onPick?: (index: number, origin: BookOrigin) => void;
  /** 0..1 turn of the book (scroll mode) */
  getProgress?: () => number;
  /** lets the parent ask where the book is on screen (scroll mode "open" button) */
  controllerRef?: React.MutableRefObject<SceneController | null>;
  className?: string;
}

/** A canvas that draws book models (the standard book.glb wearing a cover, or each item's own .glb); keyboard users get hidden buttons. */
export default function BookStage({ items, mode, labels, tips, onPick, getProgress, controllerRef, className }: BookStageProps) {
  const stageRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const ctrl = useRef<SceneController | null>(null);
  const [failed, setFailed] = useState(false);
  const [tip, setTip] = useState<TipInfo | null>(null);
  const pickRef = useRef(onPick);
  pickRef.current = onPick;
  const progRef = useRef(getProgress);
  progRef.current = getProgress;

  useEffect(() => {
    const stage = stageRef.current;
    const canvas = canvasRef.current;
    if (!stage || !canvas) return;
    let dead = false;
    mountBooks({
      canvas,
      stage,
      items,
      mode,
      onPick: (i, origin) => pickRef.current?.(i, origin),
      onTip: setTip,
      getProgress: () => (progRef.current ? progRef.current() : 1),
    })
      .then((c) => {
        if (dead) return c.dispose();
        ctrl.current = c;
        if (controllerRef) controllerRef.current = c;
      })
      .catch(() => setFailed(true));
    return () => {
      dead = true;
      ctrl.current?.dispose();
      ctrl.current = null;
      if (controllerRef) controllerRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mode, items.map((i) => `${i.cover}~${i.model ?? ""}`).join("|")]);

  const t = tip && tips ? tips[tip.index] : null;

  return (
    <div ref={stageRef} className={`bs-stage ${mode === "scroll" ? "is-spin" : ""} ${className || ""}`}>
      {mode === "shelf" && <div className="bs-board" aria-hidden="true" />}
      <canvas ref={canvasRef} className="bs-canvas" />
      {t && tip && (
        <div className="bs-tip" style={{ left: tip.x, top: tip.y }} aria-hidden="true">
          <span className="eyebrow">{t.eyebrow}</span>
          <span className="serif">{t.title}</span>
          <span className="bs-tip-m">{t.meta}</span>
        </div>
      )}
      {failed && <p className="bs-fail">3D models are unavailable in this browser.</p>}
      {mode === "shelf" &&
        labels?.map((l, i) => (
          <button
            key={i}
            type="button"
            className="sr-only"
            onClick={() => ctrl.current && onPick?.(i, ctrl.current.originFor(i))}
          >
            Open {l}
          </button>
        ))}
    </div>
  );
}
