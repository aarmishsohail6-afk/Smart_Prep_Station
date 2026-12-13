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
    <div className="flex items-center justify-between mb-8">
      {STEP_ORDER.map((step, index) => {
        const isCompleted = index < currentIndex;
        const isCurrent = index === currentIndex;

        return (
          <div key={step} className="flex items-center flex-1">
            <div className="flex flex-col items-center">
              <div
                className={`w-9 h-9 rounded-full flex items-center justify-center font-bold text-sm transition-colors ${
                  isCompleted
                    ? "bg-[#C8FF1F] text-[#161A35]"
                    : isCurrent
                    ? "bg-[#C8FF1F]/10 text-[#C8FF1F] border-2 border-[#C8FF1F]"
                    : "bg-[#101329] text-[#9995AD]"
                }`}
              >
                {isCompleted ? <Check className="w-4 h-4" /> : index + 1}
              </div>
              <span
                className={`text-xs mt-1.5 font-medium ${
                  isCurrent ? "text-[#C8FF1F]" : isCompleted ? "text-[#C9C6D6]" : "text-[#9995AD]"
                }`}
              >
                {STEP_LABELS[step]}
              </span>
            </div>
            {index < STEP_ORDER.length - 1 && (
              <div
                className={`flex-1 h-0.5 mx-2 transition-colors ${
                  isCompleted ? "bg-[#C8FF1F]" : "bg-[#101329]"
                }`}
              />
            )}
          </div>
        );
      })}
    </div>
  );
}