"use client";

import { useCheckoutStore } from "@/store/checkout";
import { COD_FEE } from "@/lib/constants";
import { formatPrice } from "@/lib/utils";
import {
  Truck,
  CreditCard,
  Wallet,
  Building2,
  Smartphone,
  Lock,
  Check,
} from "lucide-react";

const PAYMENT_METHODS = [
  {
    key: "CASH_ON_DELIVERY",
    label: "Cash on Delivery",
    description: "Pay with cash when your order arrives",
    icon: Truck,
    available: true,
  },
];

export default function PaymentStep({
  onNext,
  onBack,
}: {
  onNext: () => void;
  onBack: () => void;
}) {
  const { paymentMethod, setPaymentMethod } = useCheckoutStore();

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    onNext();
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <h2 className="text-lg font-bold text-[#C9C6D6] mb-1">Payment Method</h2>
      <p className="text-[#C9C6D6] text-sm mb-5">
        Choose how you'd like to pay for your order.
      </p>

      <div className="space-y-3">
        {PAYMENT_METHODS.map(({ key, label, description, icon: Icon, available }) => {
          const isSelected = paymentMethod === key;

          return (
            <button
              key={key}
              type="button"
              disabled={!available}
              onClick={() => available && setPaymentMethod(key)}
              className={`w-full flex items-center gap-4 p-4 rounded-xl border text-left transition-colors ${
                !available
                  ? "border-[rgba(201,198,214,0.14)] bg-[#1D2244]/50 opacity-50 cursor-not-allowed"
                  : isSelected
                  ? "border-[#C8FF1F] bg-[#C8FF1F]/5"
                  : "border-[rgba(201,198,214,0.14)] bg-[#161A35] hover:border-[#C8FF1F]/30"
              }`}
            >
              <div
                className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                  isSelected ? "bg-[#C8FF1F]/10" : "bg-[#101329]"
                }`}
              >
                <Icon className={`w-5 h-5 ${isSelected ? "text-[#C8FF1F]" : "text-[#C9C6D6]"}`} />
              </div>

              <div className="flex-1">
                <div className="flex items-center gap-2">
                  <p className="text-[#C9C6D6] font-medium text-sm">{label}</p>
                  {!available && (
                    <span className="bg-[#252B54] text-[#C9C6D6] text-xs px-2 py-0.5 rounded-full">
                      Coming Soon
                    </span>
                  )}
                </div>
                <p className="text-[#9995AD] text-xs mt-0.5">{description}</p>
                {key === "CASH_ON_DELIVERY" && COD_FEE > 0 && (
                  <p className="text-[#C9C6D6] text-xs mt-1">
                    + {formatPrice(COD_FEE)} COD fee
                  </p>
                )}
              </div>

              {available && (
                <div
                  className={`w-5 h-5 rounded-full border-2 flex items-center justify-center shrink-0 ${
                    isSelected ? "border-[#C8FF1F] bg-[#C8FF1F]" : "border-[rgba(201,198,214,0.14)]"
                  }`}
                >
                  {isSelected && <Check className="w-3 h-3 text-[#161A35]" />}
                </div>
              )}
            </button>
          );
        })}
      </div>

      <div className="flex gap-3 pt-2">
        <button
          type="button"
          onClick={onBack}
          className="border border-[rgba(201,198,214,0.14)] text-[#C9C6D6] hover:text-[#C9C6D6] font-medium py-3 px-6 rounded-xl text-sm transition-colors min-h-[48px]"
        >
          Back
        </button>
        <button
          type="submit"
          className="bg-[#C8FF1F] hover:bg-[#B4EA10] text-[#161A35] font-bold py-3 px-6 rounded-xl text-sm transition-colors min-h-[48px]"
        >
          Continue to Review
        </button>
      </div>
    </form>
  );
}