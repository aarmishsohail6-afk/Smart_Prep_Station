"use client";

import { useState, useEffect } from "react";
import { useSession } from "next-auth/react";
import { useCheckoutStore } from "@/store/checkout";
import { checkoutContactSchema } from "@/lib/validations/order";
import { Mail, Phone, User, Lock } from "lucide-react";

export default function ContactStep({ onNext }: { onNext: () => void }) {
  const { data: session } = useSession();
  const { contact, setContact } = useCheckoutStore();

  const [formData, setFormData] = useState({
    fullName: contact.fullName,
    email: contact.email,
    phone: contact.phone,
    createAccount: false,
    password: "",
  });
  const [errors, setErrors] = useState<Record<string, string>>({});

  // Pre-fill from session on mount
  useEffect(() => {
    if (session?.user && !contact.email) {
      setFormData((prev) => ({
        ...prev,
        fullName: session.user.name || prev.fullName,
        email: session.user.email || prev.email,
      }));
    }
  }, [session, contact.email]);

  function handleChange(field: string, value: string | boolean) {
    setFormData((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) setErrors((prev) => ({ ...prev, [field]: "" }));
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();

    const result = checkoutContactSchema.safeParse(formData);

    if (!result.success) {
      const fieldErrors: Record<string, string> = {};
      result.error.issues.forEach((err) => {
        if (err.path[0]) fieldErrors[err.path[0] as string] = err.message;
      });
      setErrors(fieldErrors);
      return;
    }

    setContact(result.data);
    onNext();
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <h2 className="text-lg font-bold text-[#C9C6D6] mb-1">Contact Information</h2>
      <p className="text-[#C9C6D6] text-sm mb-5">
        {session?.user
          ? "We've pre-filled your details. Feel free to update them."
          : "Enter your contact details for order updates."}
      </p>

      <div>
        <label className="block text-sm font-medium text-[#C9C6D6] mb-1.5 flex items-center gap-1.5">
          <User className="w-3.5 h-3.5" /> Full Name
        </label>
        <input
          value={formData.fullName}
          onChange={(e) => handleChange("fullName", e.target.value)}
          placeholder="John Doe"
          className={`w-full bg-[#161A35] border rounded-lg px-4 py-3 text-[#C9C6D6] placeholder-[#9995AD] focus:outline-none transition-colors ${
            errors.fullName
              ? "border-red-500"
              : "border-[rgba(201,198,214,0.14)] focus:border-[#C8FF1F]"
          }`}
        />
        {errors.fullName && (
          <p className="text-red-400 text-xs mt-1">{errors.fullName}</p>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-[#C9C6D6] mb-1.5 flex items-center gap-1.5">
            <Mail className="w-3.5 h-3.5" /> Email
          </label>
          <input
            type="email"
            value={formData.email}
            onChange={(e) => handleChange("email", e.target.value)}
            placeholder="you@example.com"
            disabled={!!session?.user?.email}
            className={`w-full bg-[#161A35] border rounded-lg px-4 py-3 text-[#C9C6D6] placeholder-[#9995AD] focus:outline-none transition-colors disabled:opacity-60 disabled:cursor-not-allowed ${
              errors.email
                ? "border-red-500"
                : "border-[rgba(201,198,214,0.14)] focus:border-[#C8FF1F]"
            }`}
          />
          {errors.email && (
            <p className="text-red-400 text-xs mt-1">{errors.email}</p>
          )}
        </div>

        <div>
          <label className="block text-sm font-medium text-[#C9C6D6] mb-1.5 flex items-center gap-1.5">
            <Phone className="w-3.5 h-3.5" /> Phone Number
          </label>
          <input
            value={formData.phone}
            onChange={(e) => handleChange("phone", e.target.value)}
            placeholder="03001234567"
            className={`w-full bg-[#161A35] border rounded-lg px-4 py-3 text-[#C9C6D6] placeholder-[#9995AD] focus:outline-none transition-colors ${
              errors.phone
                ? "border-red-500"
                : "border-[rgba(201,198,214,0.14)] focus:border-[#C8FF1F]"
            }`}
          />
          {errors.phone && (
            <p className="text-red-400 text-xs mt-1">{errors.phone}</p>
          )}
        </div>
      </div>

      {/* Guest: optional create account */}
      {!session?.user && (
        <div className="pt-2">
          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={formData.createAccount}
              onChange={(e) => handleChange("createAccount", e.target.checked)}
              className="w-4 h-4 rounded border-[rgba(201,198,214,0.14)] bg-[#161A35] text-[#C8FF1F]"
            />
            <span className="text-[#C9C6D6] text-sm">
              Create an account for faster checkout next time
            </span>
          </label>

          {formData.createAccount && (
            <div className="mt-3">
              <label className="block text-sm font-medium text-[#C9C6D6] mb-1.5 flex items-center gap-1.5">
                <Lock className="w-3.5 h-3.5" /> Create Password
              </label>
              <input
                type="password"
                value={formData.password}
                onChange={(e) => handleChange("password", e.target.value)}
                placeholder="Minimum 6 characters"
                className={`w-full bg-[#161A35] border rounded-lg px-4 py-3 text-[#C9C6D6] placeholder-[#9995AD] focus:outline-none transition-colors ${
                  errors.password
                    ? "border-red-500"
                    : "border-[rgba(201,198,214,0.14)] focus:border-[#C8FF1F]"
                }`}
              />
              {errors.password && (
                <p className="text-red-400 text-xs mt-1">{errors.password}</p>
              )}
            </div>
          )}
        </div>
      )}

      <button
        type="submit"
        className="bg-[#C8FF1F] hover:bg-[#B4EA10] text-[#161A35] font-bold py-3 px-6 rounded-full text-sm transition-colors mt-4"
      >
        Continue to Shipping
      </button>
    </form>
  );
}