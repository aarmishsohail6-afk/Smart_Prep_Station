"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import { Check, ChevronRight, ChevronLeft, Loader2 } from "lucide-react";
import "@/app/(shop)/marginalia-pages.css";
import "../affiliate.css";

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
    <div className="sp-page">
      <div className="af-reg">
        <div className="af-head">
          <p className="sp-eyebrow">Affiliate program</p>
          <h1 className="sp-h1">
            Join &amp; start <em>earning</em>.
          </h1>
          <p className="sp-lead">Complete the form below to apply as a Smart Prep Station affiliate.</p>
        </div>

        {/* Steps */}
        <div className="af-prog" aria-label="Progress">
          {STEPS.map((label, idx) => {
            const stepNum = idx + 1;
            const isDone = currentStep > stepNum;
            const isActive = currentStep === stepNum;
            return (
              <div key={label} className="st">
                <div className="col">
                  <span className={`dot ${isDone ? "done" : isActive ? "on" : ""}`}>
                    {isDone ? <Check className="w-4 h-4" /> : stepNum}
                  </span>
                  <span className={`lbl ${isActive || isDone ? "on" : ""}`}>{label}</span>
                </div>
                {idx < STEPS.length - 1 && (
                  <div className={`bar ${isDone ? "done" : ""}`} aria-hidden="true"><i /></div>
                )}
              </div>
            );
          })}
        </div>

        <div className="sp-card">
          <form onSubmit={handleSubmit} noValidate>
            {currentStep === 1 && (
              <div>
                <h2 className="af-step-title">Personal info</h2>
                <p className="af-step-sub">Tell us who you are so we can set up your account.</p>
                <Field label="Full name" required>
                  <input name="fullName" placeholder="e.g. Ali Hassan" value={formData.fullName} onChange={handleChange} required />
                </Field>
                <Field label="Email" required>
                  <input name="email" type="email" placeholder="your@email.com" value={email} onChange={handleChange} readOnly={!!session?.user?.email} />
                </Field>
                <div className="sp-two">
                  <Field label="Phone number">
                    <input name="phone" type="tel" placeholder="+92 300 0000000" value={formData.phone} onChange={handleChange} />
                  </Field>
                  <Field label="City">
                    <input name="city" placeholder="e.g. Karachi" value={formData.city} onChange={handleChange} />
                  </Field>
                </div>
              </div>
            )}

            {currentStep === 2 && (
              <div>
                <h2 className="af-step-title">Promotion channels</h2>
                <p className="af-step-sub">Where do you plan to promote Smart Prep Station products?</p>
                <div className="af-chips">
                  {PROMOTION_CHANNELS.map((channel) => {
                    const checked = formData.promotionChannels.includes(channel);
                    return (
                      <button key={channel} type="button" aria-pressed={checked} onClick={() => handleChannelToggle(channel)} className={`af-chip ${checked ? "on" : ""}`}>
                        <span className="box">{checked && <Check className="w-3 h-3" strokeWidth={3} />}</span>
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
                  />
                </Field>
              </div>
            )}

            {currentStep === 3 && (
              <div>
                <h2 className="af-step-title">Payout details</h2>
                <p className="af-step-sub">Optional now, but required before your first payout. You can add these later in your dashboard.</p>
                <Field label="Account holder name">
                  <input name="bankAccountName" placeholder="Name as on bank account" value={formData.bankAccountName} onChange={handleChange} />
                </Field>
                <div className="sp-two">
                  <Field label="Bank name">
                    <input name="bankName" placeholder="e.g. HBL, Meezan Bank" value={formData.bankName} onChange={handleChange} />
                  </Field>
                  <Field label="Account number">
                    <input name="accountNumber" placeholder="Your bank account number" value={formData.accountNumber} onChange={handleChange} />
                  </Field>
                </div>
                <Field label="IBAN">
                  <input name="iban" placeholder="PK00XXXX0000000000000000" value={formData.iban} onChange={handleChange} />
                </Field>
              </div>
            )}

            {error && <div className="sp-banner err" style={{ marginTop: 18, marginBottom: 0 }}>{error}</div>}

            <div className="af-nav">
              {currentStep > 1 ? (
                <button type="button" onClick={handleBack} className="af-btn ghost">
                  <ChevronLeft className="w-4 h-4" /> Back
                </button>
              ) : (
                <div />
              )}

              {currentStep < STEPS.length ? (
                <button key="next-btn" type="button" onClick={handleNext} className="af-btn">
                  Next <ChevronRight className="w-4 h-4" />
                </button>
              ) : (
                <button key="submit-btn" type="submit" disabled={isLoading} className="af-btn">
                  {isLoading ? (<><Loader2 className="w-4 h-4 animate-spin" /> Registering…</>) : "Register as affiliate"}
                </button>
              )}
            </div>
          </form>
        </div>

        <p className="af-fine">
          By registering you agree to our <a href="/terms">Terms &amp; Conditions</a>.
        </p>
      </div>
    </div>
  );
}

/* ── Helpers ── */

function Field({ label, required, children }: { label: string; required?: boolean; children: React.ReactNode }) {
  return (
    <div className="sp-field">
      <label>
        {label}
        {required && <span className="af-field-req">*</span>}
      </label>
      {children}
    </div>
  );
}
