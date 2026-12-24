"use client";

import { useState, useEffect } from "react";
import {
  Globe,
  Home,
  Truck,
  Mail,
  Search,
  Loader2,
  Save,
  CheckCircle2,
} from "lucide-react";
import DeliveryAreasUpload from "@/components/admin/DeliveryAreasUpload";
import ShippingMethodSelector from "@/components/admin/ShippingMethodSelector";

type Tab = "general" | "homepage" | "shipping" | "email" | "seo";

const TABS: { key: Tab; label: string; icon: any }[] = [
  { key: "general", label: "General", icon: Globe },
  { key: "homepage", label: "Homepage", icon: Home },
  { key: "shipping", label: "Shipping", icon: Truck },
  { key: "email", label: "Email", icon: Mail },
  { key: "seo", label: "SEO", icon: Search },
];

export default function SettingsPage() {
  const [activeTab, setActiveTab] = useState<Tab>("general");
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [savedMessage, setSavedMessage] = useState("");

  const [general, setGeneral] = useState({
    siteName: "Smart Prep Station",
    logoUrl: "",
    faviconUrl: "",
    contactEmail: "smartprepstation@gmail.com",
    contactPhone: "+92 300 1234567",
    address: "Karachi, Pakistan",
  });

  const [homepage, setHomepage] = useState({
    announcementText: "Free delivery on orders above PKR 2,000",
    featuredCategoryIds: [] as string[],
    heroBanners: [] as any[],
  });

  const [shipping, setShipping] = useState({
    freeShippingThreshold: 5000,
    supportedCountries: "Pakistan",
    codFee: 0,
  });

  const [email, setEmail] = useState({
    emailFromName: "Smart Prep Station",
    emailFromAddress: "",
    gmailUser: "",
  });

  const [seo, setSeo] = useState({
    metaTitle: "Smart Prep Station - Ace your exams",
    metaDescription: "Discover practical, premium study material at Smart Prep Station.",
    googleAnalyticsId: "",
  });

  useEffect(() => {
    loadSettings();
  }, []);

  async function loadSettings() {
    setIsLoading(true);
    const res = await fetch("/api/admin/settings");
    const data = await res.json();
    if (data.success) {
      const s = data.data;
      if (s.general) setGeneral({ ...general, ...s.general });
      if (s.homepage) setHomepage({ ...homepage, ...s.homepage });
      if (s.shipping) setShipping({ ...shipping, ...s.shipping });
      if (s.email) setEmail({ ...email, ...s.email });
      if (s.seo) setSeo({ ...seo, ...s.seo });
    }
    setIsLoading(false);
  }

  async function save() {
    setIsSaving(true);
    setSavedMessage("");

    const payload: Record<string, any> = {};
    if (activeTab === "general") payload.general = general;
    if (activeTab === "homepage") payload.homepage = homepage;
    if (activeTab === "shipping") {
      const { defaultShippingCost: _unused, ...rest } = shipping as typeof shipping & { defaultShippingCost?: number };
      payload.shipping = {
        ...rest,
        freeShippingThreshold: Math.max(0, Math.round(Number(shipping.freeShippingThreshold) || 0)),
      };
    }
    if (activeTab === "email") payload.email = email;
    if (activeTab === "seo") payload.seo = seo;

    const res = await fetch("/api/admin/settings", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

    if (res.ok) {
      setSavedMessage("Settings saved successfully!");
    } else {
      let msg = "Could not save settings.";
      try {
        const d = await res.json();
        if (d?.error) msg = d.error;
      } catch {}
      setSavedMessage(msg);
    }
    setIsSaving(false);
    setTimeout(() => setSavedMessage(""), 5000);
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="w-8 h-8 text-[#9c4a2f] animate-spin" />
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-4xl">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-[#2a2521]">Settings</h1>
        <button
          onClick={save}
          disabled={isSaving}
          className="flex items-center gap-2 bg-[#2a2521] hover:bg-[#453d36] disabled:opacity-50 text-[#f3ede3] font-bold py-2.5 px-5 rounded-lg text-sm transition-colors"
        >
          {isSaving ? (
            <Loader2 className="w-4 h-4 animate-spin" />
          ) : (
            <Save className="w-4 h-4" />
          )}
          Save Settings
        </button>
      </div>

      {savedMessage && (
        <div className="flex items-center gap-2 p-3 bg-[#9c4a2f]/10 border border-[#9c4a2f]/20 rounded-xl">
          <CheckCircle2 className="w-4 h-4 text-[#9c4a2f]" />
          <p className="text-[#9c4a2f] text-sm">{savedMessage}</p>
        </div>
      )}

      {/* Tab Navigation */}
      <div className="flex flex-wrap gap-2">
        {TABS.map(({ key, label, icon: Icon }) => (
          <button
            key={key}
            onClick={() => setActiveTab(key)}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium transition-colors ${
              activeTab === key
                ? "bg-[#2a2521] text-[#f3ede3]"
                : "bg-[#fbf8f1] border border-[rgba(42,37,33,0.14)] text-[#2a2521] hover:text-[#2a2521]"
            }`}
          >
            <Icon className="w-4 h-4" />
            {label}
          </button>
        ))}
      </div>

      {/* Tab Content */}
      <div className="bg-[#fbf8f1] border border-[rgba(42,37,33,0.14)] rounded-2xl p-6 space-y-5">
        {activeTab === "general" && (
          <>
            <h2 className="text-[#2a2521] font-bold">General Settings</h2>
            <Field
              label="Site Name"
              value={general.siteName}
              onChange={(v) => setGeneral({ ...general, siteName: v })}
            />
            <Field
              label="Logo URL"
              value={general.logoUrl}
              onChange={(v) => setGeneral({ ...general, logoUrl: v })}
              placeholder="https://res.cloudinary.com/..."
            />
            <Field
              label="Favicon URL"
              value={general.faviconUrl}
              onChange={(v) => setGeneral({ ...general, faviconUrl: v })}
              placeholder="https://res.cloudinary.com/..."
            />
            <Field
              label="Contact Email"
              value={general.contactEmail}
              onChange={(v) => setGeneral({ ...general, contactEmail: v })}
            />
            <Field
              label="Contact Phone"
              value={general.contactPhone}
              onChange={(v) => setGeneral({ ...general, contactPhone: v })}
            />
            <Field
              label="Store Address"
              value={general.address}
              onChange={(v) => setGeneral({ ...general, address: v })}
            />
          </>
        )}

        {activeTab === "homepage" && (
          <>
            <h2 className="text-[#2a2521] font-bold">Homepage Settings</h2>
            <Field
              label="Announcement Bar Text"
              value={homepage.announcementText}
              onChange={(v) => setHomepage({ ...homepage, announcementText: v })}
            />
            <div>
              <label className="block text-sm font-medium text-[#2a2521] mb-1.5">
                Hero Banners
              </label>
              <p className="text-[#2a2521] text-xs mb-2">
                Hero banners are managed via the admin banner editor. Use
                the Settings {">"} Homepage {">"} Hero section in the store
                front or via the site settings API.
              </p>
              {homepage.heroBanners.length > 0 ? (
                <p className="text-[#2a2521] text-sm">
                  {homepage.heroBanners.length} banner(s) configured
                </p>
              ) : (
                <p className="text-[#2a2521] text-sm">No banners configured yet</p>
              )}
            </div>
          </>
        )}

        {activeTab === "shipping" && (
          <>
            <h2 className="text-[#2a2521] font-bold">Shipping Settings</h2>
            <NumberField
              label="Free Shipping Threshold (PKR, 0 = no free shipping)"
              value={shipping.freeShippingThreshold}
              onChange={(v) => setShipping({ ...shipping, freeShippingThreshold: v })}
            />
            <NumberField
              label="COD Fee (PKR, 0 = no COD fee)"
              value={shipping.codFee}
              onChange={(v) => setShipping({ ...shipping, codFee: v })}
            />
            <Field
              label="Supported Countries"
              value={shipping.supportedCountries}
              onChange={(v) => setShipping({ ...shipping, supportedCountries: v })}
              placeholder="Pakistan, UAE, UK"
            />
            <ShippingMethodSelector />
            <DeliveryAreasUpload />
          </>
        )}

        {activeTab === "email" && (
          <>
            <h2 className="text-[#2a2521] font-bold">Email Settings</h2>
            <div className="p-3 bg-[#9c4a2f]/10 border border-[#9c4a2f]/20 rounded-xl">
              <p className="text-[#9c4a2f] text-sm">
                Email credentials are stored in your <code className="font-mono">.env</code> file
                for security. Update <code className="font-mono">GMAIL_USER</code> and{" "}
                <code className="font-mono">GMAIL_APP_PASSWORD</code> directly in your .env file.
              </p>
            </div>
            <Field
              label="Email From Name"
              value={email.emailFromName}
              onChange={(v) => setEmail({ ...email, emailFromName: v })}
              placeholder="SPS"
            />
            <Field
              label="Email From Address (display only)"
              value={email.emailFromAddress}
              onChange={(v) => setEmail({ ...email, emailFromAddress: v })}
              placeholder="smartprepstation@gmail.com"
            />
          </>
        )}

        {activeTab === "seo" && (
          <>
            <h2 className="text-[#2a2521] font-bold">SEO Settings</h2>
            <Field
              label="Default Meta Title"
              value={seo.metaTitle}
              onChange={(v) => setSeo({ ...seo, metaTitle: v })}
            />
            <TextareaField
              label="Default Meta Description"
              value={seo.metaDescription}
              onChange={(v) => setSeo({ ...seo, metaDescription: v })}
            />
            <Field
              label="Google Analytics ID"
              value={seo.googleAnalyticsId}
              onChange={(v) => setSeo({ ...seo, googleAnalyticsId: v })}
              placeholder="G-XXXXXXXXXX"
            />
          </>
        )}
      </div>
    </div>
  );
}

function Field({
  label,
  value,
  onChange,
  placeholder,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
}) {
  return (
    <div>
      <label className="block text-sm font-medium text-[#2a2521] mb-1.5">{label}</label>
      <input
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="w-full bg-[#fbf8f1] border border-[rgba(42,37,33,0.14)] rounded-lg px-4 py-2.5 text-[#2a2521] placeholder-[#7b7166]/50 text-sm focus:outline-none focus:border-[#9c4a2f] transition-colors"
      />
    </div>
  );
}

function NumberField({
  label,
  value,
  onChange,
}: {
  label: string;
  value: number;
  onChange: (v: number) => void;
}) {
  // Keep what the admin is typing as text so the box can be cleared and retyped
  // (a plain numeric value snapped back to 0 and produced "05"-style input).
  const [text, setText] = useState(String(value));

  useEffect(() => {
    // Sync when the value changes from outside (e.g. settings finished loading).
    if (Number(text) !== value) setText(String(value));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value]);

  return (
    <div>
      <label className="block text-sm font-medium text-[#2a2521] mb-1.5">{label}</label>
      <input
        type="number"
        min={0}
        step={1}
        inputMode="numeric"
        value={text}
        onChange={(e) => {
          setText(e.target.value);
          const n = parseFloat(e.target.value);
          onChange(Number.isFinite(n) && n >= 0 ? n : 0);
        }}
        className="w-full bg-[#fbf8f1] border border-[rgba(42,37,33,0.14)] rounded-lg px-4 py-2.5 text-[#2a2521] text-sm focus:outline-none focus:border-[#9c4a2f] transition-colors"
      />
    </div>
  );
}

function TextareaField({
  label,
  value,
  onChange,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
}) {
  return (
    <div>
      <label className="block text-sm font-medium text-[#2a2521] mb-1.5">{label}</label>
      <textarea
        value={value}
        onChange={(e) => onChange(e.target.value)}
        rows={3}
        className="w-full bg-[#fbf8f1] border border-[rgba(42,37,33,0.14)] rounded-lg px-4 py-2.5 text-[#2a2521] text-sm focus:outline-none focus:border-[#9c4a2f] transition-colors resize-none"
      />
    </div>
  );
}