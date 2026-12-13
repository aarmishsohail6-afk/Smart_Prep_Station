"use client";

import { useState, Suspense } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Eye, EyeOff, Loader2, CheckCircle2, XCircle } from "lucide-react";
import SiteHeader from "@/components/layout/SiteHeader";
import "@/app/(auth)/auth-marginalia.css";

const schema = z
  .object({
    password: z.string().min(8, "Password must be at least 8 characters"),
    confirmPassword: z.string(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  });

type FormData = z.infer<typeof schema>;

function ResetPasswordContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const token = searchParams.get("token");

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [error, setError] = useState("");

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<FormData>({
    resolver: zodResolver(schema),
  });

  if (!token) {
    return (
      <div className="auth-marginalia">
        <SiteHeader withPortals />
        <main className="m-stage is-split">
          <div
            className="w-full max-w-[440px] p-8 sm:p-10 rounded-[22px] text-center"
            style={{
              background: "var(--page)",
              boxShadow:
                "0 30px 60px -28px rgba(var(--shadow-warm), 0.45), inset 0 0 0 1px var(--line)",
            }}
          >
            <XCircle
              className="w-12 h-12 mx-auto mb-4"
              style={{ color: "#a33a2a" }}
              strokeWidth={1.5}
            />
            <div className="m-eyebrow">Invalid link</div>
            <h1 className="m-h1" style={{ fontSize: "clamp(28px, 3vw, 38px)" }}>
              Link <em>expired</em>.
            </h1>
            <p className="text-sm mb-6" style={{ color: "var(--dim)" }}>
              This password reset link is invalid or has already been used.
            </p>
            <Link href="/forgot-password" className="m-btn wide">
              Request new link
            </Link>
          </div>
        </main>
      </div>
    );
  }

  const onSubmit = async (data: FormData) => {
    setIsLoading(true);
    setError("");

    try {
      const res = await fetch("/api/reset-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token, password: data.password }),
      });

      const result = await res.json();

      if (res.ok) {
        setIsSuccess(true);
        setTimeout(() => router.push("/login"), 2600);
      } else {
        setError(result.error || "Something went wrong.");
      }
    } catch {
      setError("Something went wrong. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="auth-marginalia">
      <SiteHeader withPortals />
      <main className="m-stage is-split">
        <div
          className="w-full max-w-[460px] p-8 sm:p-10 rounded-[22px]"
          style={{
            background: "var(--page)",
            boxShadow:
              "0 30px 60px -28px rgba(var(--shadow-warm), 0.45), inset 0 0 0 1px var(--line)",
          }}
        >
          {!isSuccess ? (
            <>
              <div className="m-eyebrow">New credentials</div>
              <h1 className="m-h1" style={{ fontSize: "clamp(32px, 3.6vw, 44px)" }}>
                Choose a <em>new password</em>.
              </h1>

              {error && <div className="m-banner m-banner-err">{error}</div>}

              <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
                <div>
                  <div className={`m-field ${errors.password ? "err" : ""}`}>
                    <input
                      {...register("password")}
                      id="rp-pass"
                      type={showPassword ? "text" : "password"}
                      placeholder=" "
                      autoComplete="new-password"
                    />
                    <label htmlFor="rp-pass">New password</label>
                    <button
                      type="button"
                      className="m-eye"
                      onClick={() => setShowPassword((v) => !v)}
                      aria-label={showPassword ? "Hide password" : "Show password"}
                    >
                      {showPassword ? (
                        <EyeOff className="w-[17px] h-[17px]" strokeWidth={1.6} />
                      ) : (
                        <Eye className="w-[17px] h-[17px]" strokeWidth={1.6} />
                      )}
                    </button>
                  </div>
                  {errors.password && (
                    <p className="m-msg">{errors.password.message}</p>
                  )}
                </div>

                <div>
                  <div className={`m-field ${errors.confirmPassword ? "err" : ""}`}>
                    <input
                      {...register("confirmPassword")}
                      id="rp-confirm"
                      type={showConfirm ? "text" : "password"}
                      placeholder=" "
                      autoComplete="new-password"
                    />
                    <label htmlFor="rp-confirm">Confirm password</label>
                    <button
                      type="button"
                      className="m-eye"
                      onClick={() => setShowConfirm((v) => !v)}
                      aria-label={showConfirm ? "Hide password" : "Show password"}
                    >
                      {showConfirm ? (
                        <EyeOff className="w-[17px] h-[17px]" strokeWidth={1.6} />
                      ) : (
                        <Eye className="w-[17px] h-[17px]" strokeWidth={1.6} />
                      )}
                    </button>
                  </div>
                  {errors.confirmPassword && (
                    <p className="m-msg">{errors.confirmPassword.message}</p>
                  )}
                </div>

                <button
                  type="submit"
                  disabled={isLoading}
                  className="m-btn wide"
                >
                  {isLoading ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      Resetting…
                    </>
                  ) : (
                    "Reset password"
                  )}
                </button>
              </form>
            </>
          ) : (
            <div className="text-center py-2">
              <CheckCircle2
                className="w-12 h-12 mx-auto mb-4"
                style={{ color: "var(--accent)" }}
                strokeWidth={1.5}
              />
              <div className="m-eyebrow">Updated</div>
              <h2
                className="mt-2 mb-2 text-3xl"
                style={{ fontFamily: "var(--serif)" }}
              >
                Password <em>reset</em>.
              </h2>
              <p className="text-sm mb-6" style={{ color: "var(--dim)" }}>
                Your password has been updated. Redirecting to sign in…
              </p>
              <Link href="/login" className="m-btn wide">
                Go to sign in
              </Link>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}

export default function ResetPasswordPage() {
  return (
    <Suspense
      fallback={
        <div
          className="min-h-screen flex items-center justify-center"
          style={{ background: "#f3ede3", color: "#9c4a2f" }}
        >
          <Loader2 className="w-7 h-7 animate-spin" />
        </div>
      }
    >
      <ResetPasswordContent />
    </Suspense>
  );
}
