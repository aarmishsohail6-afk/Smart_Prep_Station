"use client";
/**
 * WebGL thermal receipt (port of domvybe.com/library/receipt-checkout, MIT). The stage is created while the
 * box animation plays (hidden), so `controller.start()` begins printing with no delay.
 */
import { useEffect, useRef, type MutableRefObject } from "react";
import { createReceiptStage, type ReceiptData, type ReceiptStage } from "@/lib/receiptStage";
import { RECEIPT_CSS } from "@/lib/receiptCss";

export type { ReceiptData, ReceiptStage };

export default function PackReceipt({ data, stageRef }: { data: ReceiptData; stageRef: MutableRefObject<ReceiptStage | null> }) {
  const host = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const st = createReceiptStage(host.current!, data);
    stageRef.current = st;
    return () => {
      st.dispose();
      if (stageRef.current === st) stageRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [data]);
  return (
    <>
      <style>{RECEIPT_CSS}</style>
      <div ref={host} style={{ position: "absolute", inset: 0 }} />
    </>
  );
}
