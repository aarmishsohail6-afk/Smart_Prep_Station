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
      <h2 className="serif ck-h2">Payment Method</h2>
      <p className="ck-lead">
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
              className={`ck-choice w-full flex items-center gap-4 text-left ${isSelected ? "is-on" : ""}`}
            >
              <div
                className="ck-ico"
              >
                <Icon className="w-5 h-5" />
              </div>

              <div className="flex-1">
                <div className="flex items-center gap-2">
                  <p className="text-[var(--ink)] font-medium text-sm">{label}</p>
                  {!available && (
                    <span className="bg-[var(--paper-2)] text-[var(--ink)] text-xs px-2 py-0.5 rounded-full">
                      Coming Soon
                    </span>
                  )}
                </div>
                <p className="text-[var(--dim)] text-xs mt-0.5">{description}</p>
                {key === "CASH_ON_DELIVERY" && COD_FEE > 0 && (
                  <p className="text-[var(--ink)] text-xs mt-1">
                    + {formatPrice(COD_FEE)} COD fee
                  </p>
                )}
              </div>

              {available && (
                <div
                  className={`ck-radio ${isSelected ? "is-on" : ""}`}
                >
                  {isSelected && <Check className="w-3 h-3" />}
                </div>
              )}
            </button>
          );
        })}
      </div>

      <div className="ck-actions">
        <button
          type="button"
          onClick={onBack}
          className="btn-paper-ghost ck-btn"
        >
          Back
        </button>
        <button
          type="submit"
          className="btn-paper ck-btn"
        >
          Continue to Review
        </button>
      </div>
    </form>
  );
}