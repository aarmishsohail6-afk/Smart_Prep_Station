"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import { CheckCircle2, ChevronRight, ChevronLeft, Loader2 } from "lucide-react";

const STEPS = ["Personal Info", "Promotion", "Payout Details"];

const PROMOTION_CHANNELS = [
  "Instagram",
  "YouTube",
  "TikTok",
  "Blog/Website",
  "WhatsApp",
  "Twitter/X",
  "Other",
];

interface FormData {
  fullName: string;
  email: string;
  phone: string;
  city: string;
  promotionChannels: string[];
  promotionDescription: string;
  bankAccountName: string;
  bankName: string;
  accountNumber: string;
  iban: string;
}

export default function AffiliateRegisterPage() {
  const router = useRouter();
  const { data: session } = useSession();

  const [currentStep, setCurrentStep] = useState(1);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [formData, setFormData] = useState<FormData>({
    fullName: "",
    email: session?.user?.email ?? "",
    phone: "",
    city: "",
    promotionChannels: [],
    promotionDescription: "",
    bankAccountName: "",
    bankName: "",
    accountNumber: "",
    iban: "",
  });

  // Sync email once session loads
  const email = session?.user?.email ?? formData.email;

  function handleChange(
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  }

  function handleChannelToggle(channel: string) {
    setFormData((prev) => {
      const exists = prev.promotionChannels.includes(channel);
      return {
        ...prev,
        promotionChannels: exists
          ? prev.promotionChannels.filter((c) => c !== channel)
          : [...prev.promotionChannels, channel],
      };
    });
  }

  function handleNext(e: React.MouseEvent) {
    e.preventDefault();
    setError(null);

    // Basic validation per step
    if (currentStep === 1) {
      if (!formData.fullName.trim()) {
        setError("Full name is required.");
        return;
      }
      if (!email.trim()) {
        setError("Email is required.");
        return;
      }
    }

    if (currentStep === 2) {
      if (formData.promotionChannels.length === 0) {
        setError("Please select at least one promotion channel.");
        return;
      }
    }

    setCurrentStep((s) => s + 1);
  }

  function handleBack(e: React.MouseEvent) {
    e.preventDefault();
    setError(null);
    setCurrentStep((s) => s - 1);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setIsLoading(true);

    try {
      const payload = { ...formData, email };
      const res = await fetch("/api/affiliate/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data?.error || data?.message || "Registration failed. Please try again.");
      }

      router.push("/affiliate/dashboard");
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <main className="min-h-screen bg-[#161A35] flex items-center justify-center px-4 py-16">
      <div className="w-full max-w-xl">
        {/* Header */}
        <div className="text-center mb-10">
          <span className="inline-block bg-[#C8FF1F]/10 text-[#C8FF1F] text-xs font-semibold uppercase tracking-widest px-4 py-1.5 rounded-full mb-4">
            Affiliate Program
          </span>
          <h1 className="text-3xl font-bold text-[#C9C6D6]">Join & Start Earning</h1>
          <p className="text-[#C9C6D6] mt-2 text-sm">
            Complete the form below to apply as a SmartPrep Station affiliate.
          </p>
        </div>

        {/* Step Progress Bar */}
        <div className="flex items-center justify-between mb-8 gap-2">
          {STEPS.map((label, idx) => {
            const stepNum = idx + 1;
            const isDone = currentStep > stepNum;
            const isActive = currentStep === stepNum;
            return (
              <div key={label} className="flex-1 flex flex-col items-center gap-1">
                <div
                  className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold border-2 transition-all ${
                    isDone
                      ? "bg-[#C8FF1F] border-[#C8FF1F] text-[#161A35]"
                      : isActive
                      ? "border-[#C8FF1F] text-[#C8FF1F] bg-transparent"
                      : "border-[rgba(201,198,214,0.14)] text-[#C9C6D6] bg-transparent"
                  }`}
                >
                  {isDone ? <CheckCircle2 className="w-4 h-4" /> : stepNum}
                </div>
                <span
                  className={`text-xs font-medium ${
                    isActive ? "text-[#C8FF1F]" : isDone ? "text-[#C9C6D6]" : "text-[#C9C6D6]"
                  }`}
                >
                  {label}
                </span>
                {/* Connector bar */}
                {idx < STEPS.length - 1 && (
                  <div className="absolute" aria-hidden="true" />
                )}
              </div>
            );
          })}
        </div>

        {/* Progress track */}
        <div className="w-full h-1 bg-[rgba(255,255,255,0.08)] rounded-full mb-8">
          <div
            className="h-1 bg-[#C8FF1F] rounded-full transition-all duration-500"
            style={{ width: `${((currentStep - 1) / (STEPS.length - 1)) * 100}%` }}
          />
        </div>

        {/* Card */}
        <div className="bg-[#1D2244] rounded-2xl border border-[rgba(201,198,214,0.14)] p-5 sm:p-8">
          <form onSubmit={handleSubmit} noValidate>
            {/* ── Step 1: Personal Info ── */}
            {currentStep === 1 && (
              <div className="space-y-5">
                <h2 className="text-lg font-semibold text-[#C9C6D6] mb-1">Personal Info</h2>
                <Field label="Full Name" required>
                  <Input
                    name="fullName"
                    placeholder="e.g. Ali Hassan"
                    value={formData.fullName}
                    onChange={handleChange}
                    required
                  />
                </Field>
                <Field label="Email" required>
                  <Input
                    name="email"
                    type="email"
                    placeholder="your@email.com"
                    value={email}
                    onChange={handleChange}
                    readOnly={!!session?.user?.email}
                    className={session?.user?.email ? "opacity-60 cursor-not-allowed" : ""}
                  />
                </Field>
                <Field label="Phone Number">
                  <Input
                    name="phone"
                    type="tel"
                    placeholder="+92 300 0000000"
                    value={formData.phone}
                    onChange={handleChange}
                  />
                </Field>
                <Field label="City">
                  <Input
                    name="city"
                    placeholder="e.g. Karachi"
                    value={formData.city}
                    onChange={handleChange}
                  />
                </Field>
              </div>
            )}

            {/* ── Step 2: Promotion ── */}
            {currentStep === 2 && (
              <div className="space-y-5">
                <h2 className="text-lg font-semibold text-[#C9C6D6] mb-1">Promotion Channels</h2>
                <p className="text-[#C9C6D6] text-sm">
                  Where do you plan to promote SmartPrep Station products?
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {PROMOTION_CHANNELS.map((channel) => {
                    const checked = formData.promotionChannels.includes(channel);
                    return (
                      <button
                        key={channel}
                        type="button"
                        onClick={() => handleChannelToggle(channel)}
                        className={`flex items-center gap-2 min-h-[44px] px-4 py-3 rounded-xl border text-sm font-medium transition-all ${
                          checked
                            ? "bg-[#C8FF1F]/10 border-[#C8FF1F] text-[#C8FF1F]"
                            : "border-[rgba(201,198,214,0.14)] text-[#C9C6D6] hover:border-[rgba(201,198,214,0.14)] hover:text-[#C9C6D6]"
                        }`}
                      >
                        <span
                          className={`w-4 h-4 rounded border flex items-center justify-center shrink-0 ${
                            checked
                              ? "bg-[#C8FF1F] border-[#C8FF1F]"
                              : "border-[rgba(201,198,214,0.14)]"
                          }`}
                        >
                          {checked && (
                            <svg
                              className="w-3 h-3 text-[#161A35]"
                              fill="none"
                              viewBox="0 0 12 12"
                            >
                              <path
                                d="M2 6l3 3 5-5"
                                stroke="currentColor"
                                strokeWidth="1.8"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                              />
                            </svg>
                          )}
                        </span>
                        {channel}
                      </button>
                    );
                  })}
                </div>
                <Field label="Describe how you promote">
                  <textarea
                    name="promotionDescription"
                    rows={4}
                    placeholder="Tell us about your audience, content style, and how you'd promote our products…"
                    value={formData.promotionDescription}
                    onChange={handleChange}
                    className="w-full bg-[#161A35] border border-[rgba(201,198,214,0.14)] rounded-xl px-4 py-3 min-h-[44px] text-sm text-[#C9C6D6] placeholder-[#9995AD]/50 focus:outline-none focus:border-[#C8FF1F]/60 resize-none transition-colors"
                  />
                </Field>
              </div>
            )}

            {/* ── Step 3: Payout Details ── */}
            {currentStep === 3 && (
              <div className="space-y-5">
                <h2 className="text-lg font-semibold text-[#C9C6D6] mb-1">Payout Details</h2>
                <p className="text-[#C9C6D6] text-sm">
                  Optional but required before your first payout. You can add these later in your dashboard.
                </p>
                <Field label="Account Holder Name">
                  <Input
                    name="bankAccountName"
                    placeholder="Name as on bank account"
                    value={formData.bankAccountName}
                    onChange={handleChange}
                  />
                </Field>
                <Field label="Bank Name">
                  <Input
                    name="bankName"
                    placeholder="e.g. HBL, Meezan Bank"
                    value={formData.bankName}
                    onChange={handleChange}
                  />
                </Field>
                <Field label="Account Number">
                  <Input
                    name="accountNumber"
                    placeholder="Your bank account number"
                    value={formData.accountNumber}
                    onChange={handleChange}
                  />
                </Field>
                <Field label="IBAN">
                  <Input
                    name="iban"
                    placeholder="PK00XXXX0000000000000000"
                    value={formData.iban}
                    onChange={handleChange}
                  />
                </Field>
              </div>
            )}

            {/* Error */}
            {error && (
              <p className="mt-4 text-sm text-red-400 bg-red-400/10 border border-red-400/20 rounded-xl px-4 py-3">
                {error}
              </p>
            )}

            {/* Navigation Buttons */}
            <div className="flex items-center justify-between mt-8 gap-3">
              {currentStep > 1 ? (
                <button
                  type="button"
                  onClick={handleBack}
                  className="flex items-center gap-1.5 px-5 py-2.5 min-h-[44px] rounded-xl border border-[rgba(201,198,214,0.14)] text-[#C9C6D6] text-sm font-medium hover:text-[#C9C6D6] hover:border-[rgba(201,198,214,0.14)] transition-colors"
                >
                  <ChevronLeft className="w-4 h-4" />
                  Back
                </button>
              ) : (
                <div />
              )}

              {currentStep < STEPS.length ? (
                <button
                  key="next-btn"
                  type="button"
                  onClick={handleNext}
                  className="flex items-center gap-1.5 px-6 py-2.5 min-h-[44px] rounded-xl bg-[#C8FF1F] text-[#161A35] text-sm font-bold hover:bg-[#B4EA10] transition-colors ml-auto"
                >
                  Next
                  <ChevronRight className="w-4 h-4" />
                </button>
              ) : (
                <button
                  key="submit-btn"
                  type="submit"
                  disabled={isLoading}
                  className="flex items-center gap-2 px-6 py-2.5 min-h-[44px] rounded-xl bg-[#C8FF1F] text-[#161A35] text-sm font-bold hover:bg-[#B4EA10] disabled:opacity-60 disabled:cursor-not-allowed transition-colors ml-auto"
                >
                  {isLoading ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      Registering...
                    </>
                  ) : (
                    "Register as Affiliate"
                  )}
                </button>
              )}
            </div>
          </form>
        </div>

        <p className="text-center text-[#C9C6D6] text-xs mt-6">
          By registering you agree to our{" "}
          <a href="/terms" className="underline hover:text-[#C9C6D6]">
            Terms & Conditions
          </a>
          .
        </p>
      </div>
    </main>
  );
}

/* ── Helpers ── */

function Field({
  label,
  required,
  children,
}: {
  label: string;
  required?: boolean;
  children: React.ReactNode;
}) {
  return (
    <div className="flex flex-col gap-1.5">
      <label className="text-sm font-medium text-[#C9C6D6]">
        {label}
        {required && <span className="text-[#C8FF1F] ml-0.5">*</span>}
      </label>
      {children}
    </div>
  );
}

function Input({
  className = "",
  ...props
}: React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <input
      {...props}
      className={`w-full bg-[#161A35] border border-[rgba(201,198,214,0.14)] rounded-xl px-4 py-3 min-h-[44px] text-sm text-[#C9C6D6] placeholder-[#9995AD]/50 focus:outline-none focus:border-[#C8FF1F]/60 transition-colors ${className}`}
    />
  );
}
