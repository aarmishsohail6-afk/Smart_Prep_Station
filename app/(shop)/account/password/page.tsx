"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Loader2, Lock, Eye, EyeOff, CheckCircle2, AlertCircle } from "lucide-react";

const schema = z
  .object({
    currentPassword: z.string().min(1, "Current password is required"),
    newPassword: z.string().min(8, "Must be at least 8 characters"),
    confirmPassword: z.string(),
  })
  .refine((d) => d.newPassword === d.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  });

type FormData = z.infer<typeof schema>;

export default function PasswordPage() {
  const [showCurrent, setShowCurrent] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [success, setSuccess] = useState("");
  const [error, setError] = useState("");

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<FormData>({ resolver: zodResolver(schema) });

  const onSubmit = async (data: FormData) => {
    setIsLoading(true);
    setSuccess("");
    setError("");

    const res = await fetch("/api/account/password", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        currentPassword: data.currentPassword,
        newPassword: data.newPassword,
      }),
    });

    const result = await res.json();
    if (res.ok) {
      setSuccess("Password changed successfully!");
      reset();
    } else {
      setError(result.error || "Something went wrong.");
    }
    setIsLoading(false);
  };

  const fields = [
    { name: "currentPassword" as const, label: "Current password", show: showCurrent, toggle: () => setShowCurrent(!showCurrent), auto: "current-password" },
    { name: "newPassword" as const, label: "New password", show: showNew, toggle: () => setShowNew(!showNew), auto: "new-password" },
    { name: "confirmPassword" as const, label: "Confirm new password", show: showConfirm, toggle: () => setShowConfirm(!showConfirm), auto: "new-password" },
  ];

  return (
    <section className="acct-card">
      <div className="acct-sec-h">
        <div>
          <p className="eyebrow">Change password</p>
          <h2>
            A fresh <em>key</em> for your account.
          </h2>
        </div>
      </div>

      {success && (
        <div className="acct-banner ok" role="status">
          <CheckCircle2 size={17} />
          <span>{success}</span>
        </div>
      )}
      {error && (
        <div className="acct-banner err" role="alert">
          <AlertCircle size={17} />
          <span>{error}</span>
        </div>
      )}

      <form onSubmit={handleSubmit(onSubmit)} noValidate style={{ maxWidth: 520 }}>
        {fields.map(({ name, label, show, toggle, auto }) => (
          <label key={name} className="acct-field">
            <span className="lb">{label}</span>
            <div className="acct-pw">
              <input
                {...register(name)}
                type={show ? "text" : "password"}
                autoComplete={auto}
                className={`acct-input pw ${errors[name] ? "err" : ""}`}
              />
              <button type="button" onClick={toggle} className="acct-eye" aria-label={show ? "Hide password" : "Show password"}>
                {show ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
            {errors[name] && <p className="acct-msg">{errors[name]?.message}</p>}
          </label>
        ))}

        <div className="acct-actions">
          <button type="submit" disabled={isLoading} className="btn-paper">
            {isLoading ? <Loader2 size={16} className="animate-spin" /> : <Lock size={16} />}
            Update password
          </button>
        </div>
      </form>
    </section>
  );
}
