"use client";

import { Check } from "lucide-react";
import { CheckoutStep, STEP_ORDER } from "@/store/checkout";

const STEP_LABELS: Record<CheckoutStep, string> = {
  contact: "Contact",
  shipping: "Shipping",
  payment: "Payment",
  review: "Review",
};

export default function CheckoutProgress({
  currentStep,
}: {
  currentStep: CheckoutStep;
}) {
  const currentIndex = STEP_ORDER.indexOf(currentStep);

  return (
    <ol className="ck-steps" aria-label="Checkout progress">
      {STEP_ORDER.map((step, index) => {
        const isCompleted = index < currentIndex;
        const isCurrent = index === currentIndex;

        return (
          <li
            key={step}
            className={`ck-step${isCompleted ? " is-done" : ""}${isCurrent ? " is-now" : ""}`}
            aria-current={isCurrent ? "step" : undefined}
          >
            <span className="ck-step-n">
              {isCompleted ? <Check className="w-3.5 h-3.5" /> : index + 1}
            </span>
            <span className="serif ck-step-l">{STEP_LABELS[step]}</span>
          </li>
        );
      })}
    </ol>
  );
}
