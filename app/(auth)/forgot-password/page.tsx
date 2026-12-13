"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import Link from "next/link";
import { Loader2, ArrowLeft, CheckCircle2 } from "lucide-react";
import SiteHeader from "@/components/layout/SiteHeader";
import "@/app/(auth)/auth-marginalia.css";

const schema = z.object({
  email: z.string().email("Invalid email address"),
});

type FormData = z.infer<typeof schema>;

export default function ForgotPasswordPage() {
  const [isLoading, setIsLoading] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [error, setError] = useState("");

  const {
    register,
    handleSubmit,
    getValues,
    formState: { errors },
  } = useForm<FormData>({
    resolver: zodResolver(schema),
  });

  const onSubmit = async (data: FormData) => {
    setIsLoading(true);
    setError("");

    try {
      const res = await fetch("/api/forgot-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });

      const result = await res.json();

      if (res.ok) {
        setIsSuccess(true);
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
              <div className="m-eyebrow">Password recovery</div>
              <h1 className="m-h1" style={{ fontSize: "clamp(32px, 3.6vw, 44px)" }}>
                Reset your <em>password</em>.
              </h1>
              <p className="mb-6 text-sm" style={{ color: "var(--dim)" }}>
                Enter your email address and we&apos;ll send you a link to reset your password.
              </p>

              {error && (
                <div className="m-banner m-banner-err">{error}</div>
              )}

              <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
                <div>
                  <div className={`m-field ${errors.email ? "err" : ""}`}>
                    <input
                      {...register("email")}
                      id="fp-mail"
                      type="email"
                      placeholder=" "
                      autoComplete="email"
                    />
                    <label htmlFor="fp-mail">Email address</label>
                  </div>
                  {errors.email && (
                    <p className="m-msg">{errors.email.message}</p>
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
                      Sending…
                    </>
                  ) : (
                    "Send reset link"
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
              <div className="m-eyebrow">Sent</div>
              <h2
                className="mt-2 mb-2 text-3xl"
                style={{ fontFamily: "var(--serif)" }}
              >
                Check your <em>inbox</em>.
              </h2>
              <p className="text-sm mb-2" style={{ color: "var(--dim)" }}>
                We sent a password reset link to:
              </p>
              <p className="font-medium text-sm mb-4" style={{ color: "var(--ink)" }}>
                {getValues("email")}
              </p>
              <p className="text-xs" style={{ color: "var(--dim)" }}>
                The link expires in 1 hour. Check your spam folder if you don&apos;t see it.
              </p>
            </div>
          )}

          <div
            className="mt-6 pt-5"
            style={{ borderTop: "1px solid var(--line)" }}
          >
            <Link
              href="/login"
              className="m-link inline-flex items-center gap-2 text-sm"
            >
              <ArrowLeft className="w-4 h-4" />
              Back to sign in
            </Link>
          </div>
        </div>
      </main>
    </div>
  );
}
