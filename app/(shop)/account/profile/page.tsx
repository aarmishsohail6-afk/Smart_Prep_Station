"use client";

import { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Loader2, Save, CheckCircle2, AlertCircle } from "lucide-react";

const schema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters"),
  phone: z.string().optional(),
});

type FormData = z.infer<typeof schema>;

export default function ProfilePage() {
  const [isLoading, setIsLoading] = useState(false);
  const [isFetching, setIsFetching] = useState(true);
  const [success, setSuccess] = useState("");
  const [error, setError] = useState("");

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<FormData>({ resolver: zodResolver(schema) });

  useEffect(() => {
    fetch("/api/account/profile")
      .then((r) => r.json())
      .then((data) => {
        if (data.success) reset(data.data);
      })
      .finally(() => setIsFetching(false));
  }, [reset]);

  const onSubmit = async (data: FormData) => {
    setIsLoading(true);
    setSuccess("");
    setError("");

    const res = await fetch("/api/account/profile", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });

    const result = await res.json();
    if (res.ok) {
      setSuccess("Profile updated successfully!");
    } else {
      setError(result.error || "Something went wrong.");
    }
    setIsLoading(false);
  };

  if (isFetching) {
    return (
      <div className="acct-card">
        <div className="acct-skel" style={{ height: 22, width: 160, marginBottom: 26 }} />
        <div className="acct-skel" style={{ height: 52, marginBottom: 18 }} />
        <div className="acct-skel" style={{ height: 52, marginBottom: 26 }} />
        <div className="acct-skel" style={{ height: 46, width: 170, borderRadius: 999 }} />
      </div>
    );
  }

  return (
    <section className="acct-card">
      <div className="acct-sec-h">
        <div>
          <p className="eyebrow">Personal information</p>
          <h2>
            Tell us who’s <em>studying.</em>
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

      <form onSubmit={handleSubmit(onSubmit)} noValidate>
        <div className="acct-form-grid">
          <label className="acct-field">
            <span className="lb">Full name</span>
            <input {...register("name")} className={`acct-input ${errors.name ? "err" : ""}`} autoComplete="name" />
            {errors.name && <p className="acct-msg">{errors.name.message}</p>}
          </label>

          <label className="acct-field">
            <span className="lb">Phone number</span>
            <input
              {...register("phone")}
              type="tel"
              placeholder="+92 300 1234567"
              className="acct-input"
              autoComplete="tel"
            />
          </label>
        </div>

        <div className="acct-actions">
          <button type="submit" disabled={isLoading} className="btn-paper">
            {isLoading ? <Loader2 size={16} className="animate-spin" /> : <Save size={16} />}
            Save changes
          </button>
        </div>
      </form>
    </section>
  );
}
