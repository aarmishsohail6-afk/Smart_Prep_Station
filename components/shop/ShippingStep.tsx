"use client";

import { useState, useEffect } from "react";
import { useSession } from "next-auth/react";
import { useCheckoutStore } from "@/store/checkout";
import { checkoutShippingSchema } from "@/lib/validations/order";
import { MapPin, Phone, User, Hash, Check, Plus, Loader2, Package } from "lucide-react";


interface SavedAddress {
  id: string;
  fullName: string;
  phone: string;
  country: string;
  city: string;
  address: string;
  postalCode: string;
  isDefault: boolean;
  areaName?: string | null;
  deliveryFee?: number | null;
}

const COUNTRIES = ["Pakistan"];

// Karachi areas with delivery fees from the Excel file
const KARACHI_AREAS: { name: string; fee: number }[] = [
  { name: "Ancholi", fee: 270 },
  { name: "Bahadurabad", fee: 270 },
  { name: "Baldia Town", fee: 350 },
  { name: "Bin Qasim", fee: 200 },
  { name: "Buffer Zone", fee: 300 },
  { name: "Cantt Station", fee: 200 },
  { name: "City Station", fee: 200 },
  { name: "Clifton Block 1", fee: 250 },
  { name: "Clifton Block 2", fee: 250 },
  { name: "Clifton Block 3", fee: 200 },
  { name: "Clifton Block 4", fee: 250 },
  { name: "Clifton Block 5", fee: 200 },
  { name: "Clifton Block 6", fee: 300 },
  { name: "Clifton Block 7", fee: 200 },
  { name: "Clifton Block 8", fee: 200 },
  { name: "Clifton Block 9", fee: 200 },
  { name: "Defence Phase 1", fee: 200 },
  { name: "Defence Phase 2", fee: 200 },
  { name: "Defence Phase 4", fee: 200 },
  { name: "Defence Phase 5", fee: 200 },
  { name: "Defence Phase 6", fee: 220 },
  { name: "Defence Phase 7", fee: 230 },
  { name: "Defence Phase 8", fee: 309 },
  { name: "Drigh Road", fee: 400 },
  { name: "Empress Market", fee: 200 },
  { name: "Federal B Area Block 1", fee: 270 },
  { name: "Federal B Area Block 2", fee: 300 },
  { name: "Federal B Area Block 3", fee: 250 },
  { name: "Federal B Area Block 4", fee: 270 },
  { name: "Federal B Area Block 5", fee: 270 },
  { name: "Federal B Area Block 6", fee: 240 },
  { name: "Federal B Area Block 7", fee: 270 },
  { name: "Federal B Area Block 8", fee: 350 },
  { name: "Federal B Area Block 9", fee: 300 },
  { name: "Federal B Area Block 10", fee: 270 },
  { name: "Federal B Area Block 11", fee: 300 },
  { name: "Federal B Area Block 12", fee: 300 },
  { name: "Federal B Area Block 13", fee: 320 },
  { name: "Federal B Area Block 14", fee: 270 },
  { name: "Federal B Area Block 15", fee: 300 },
  { name: "Federal B Area Block 16", fee: 270 },
  { name: "Federal B Area Block 17", fee: 270 },
  { name: "Federal B Area Block 18", fee: 340 },
  { name: "Federal B Area Block 19", fee: 350 },
  { name: "Federal B Area Block 20", fee: 340 },
  { name: "Garden", fee: 200 },
  { name: "Gulberg", fee: 340 },
  { name: "Gulistan-e-Jauhar Block 1", fee: 330 },
  { name: "Gulistan-e-Jauhar Block 2", fee: 350 },
  { name: "Gulistan-e-Jauhar Block 3", fee: 350 },
  { name: "Gulistan-e-Jauhar Block 4", fee: 350 },
  { name: "Gulistan-e-Jauhar Block 5", fee: 350 },
  { name: "Gulistan-e-Jauhar Block 6", fee: 350 },
  { name: "Gulistan-e-Jauhar Block 7", fee: 350 },
  { name: "Gulistan-e-Jauhar Block 8", fee: 350 },
  { name: "Gulistan-e-Jauhar Block 9", fee: 350 },
  { name: "Gulistan-e-Jauhar Block 10", fee: 350 },
  { name: "Gulistan-e-Jauhar Block 11", fee: 350 },
  { name: "Gulistan-e-Jauhar Block 12", fee: 350 },
  { name: "Gulistan-e-Jauhar Block 13", fee: 350 },
  { name: "Gulistan-e-Jauhar Block 14", fee: 350 },
  { name: "Gulistan-e-Jauhar Block 15", fee: 340 },
  { name: "Gulistan-e-Jauhar Block 16", fee: 350 },
  { name: "Gulistan-e-Jauhar Block 17", fee: 340 },
  { name: "Gulistan-e-Jauhar Block 18", fee: 340 },
  { name: "Gulistan-e-Jauhar Block 19", fee: 350 },
  { name: "Gulistan-e-Jauhar Block 20", fee: 300 },
  { name: "Gulshan-e-Iqbal Block 1", fee: 250 },
  { name: "Gulshan-e-Iqbal Block 2", fee: 300 },
  { name: "Gulshan-e-Iqbal Block 3", fee: 350 },
  { name: "Gulshan-e-Iqbal Block 4", fee: 350 },
  { name: "Gulshan-e-Iqbal Block 5", fee: 300 },
  { name: "Gulshan-e-Iqbal Block 6", fee: 350 },
  { name: "Gulshan-e-Iqbal Block 7", fee: 300 },
  { name: "Gulshan-e-Iqbal Block 10", fee: 320 },
  { name: "Gulshan-e-Iqbal Block 11", fee: 320 },
  { name: "Gulshan-e-Iqbal Block 13", fee: 300 },
  { name: "Gulshan-e-Iqbal Block 14", fee: 250 },
  { name: "Gulshan-e-Iqbal Block 15", fee: 250 },
  { name: "Gulshan-e-Iqbal Block 16", fee: 270 },
  { name: "Gulshan-e-Iqbal Block 17", fee: 250 },
  { name: "Gulshan-e-Iqbal Block 18", fee: 270 },
  { name: "Gulshan-e-Iqbal Block 19", fee: 300 },
  { name: "Gulzar-e-Hijri", fee: 450 },
  { name: "Hawksbay", fee: 250 },
  { name: "I.I. Chundrigar Road", fee: 200 },
  { name: "Jamshed Town", fee: 200 },
  { name: "Karachi University", fee: 430 },
  { name: "Keamari", fee: 400 },
  { name: "Kharadar", fee: 200 },
  { name: "Korangi", fee: 200 },
  { name: "Korangi Industrial Area", fee: 350 },
  { name: "Landhi", fee: 500 },
  { name: "Liaquatabad", fee: 270 },
  { name: "Lyari", fee: 200 },
  { name: "M.A. Jinnah Road", fee: 200 },
  { name: "Malir", fee: 200 },
  { name: "Malir Cantt", fee: 500 },
  { name: "Manghopir", fee: 300 },
  { name: "Maripur", fee: 350 },
  { name: "Model Colony", fee: 470 },
  { name: "Nazimabad", fee: 270 },
  { name: "Nazimabad Block 1", fee: 230 },
  { name: "Nazimabad Block 2", fee: 230 },
  { name: "Nazimabad Block 3", fee: 250 },
  { name: "Nazimabad Block 4", fee: 230 },
  { name: "New Karachi", fee: 700 },
  { name: "North Karachi Sector 5A", fee: 400 },
  { name: "North Karachi Sector 5B", fee: 850 },
  { name: "North Karachi Sector 5C", fee: 400 },
  { name: "North Karachi Sector 5D", fee: 400 },
  { name: "North Karachi Sector 7A", fee: 400 },
  { name: "North Karachi Sector 7B", fee: 400 },
  { name: "North Karachi Sector 7C", fee: 400 },
  { name: "North Karachi Sector 7D", fee: 400 },
  { name: "North Karachi Sector 11A", fee: 400 },
  { name: "North Karachi Sector 11B", fee: 400 },
  { name: "North Karachi Sector 11C", fee: 400 },
  { name: "North Karachi Sector 11D", fee: 450 },
  { name: "North Karachi Sector 11E", fee: 400 },
  { name: "North Karachi Sector 11F", fee: 400 },
  { name: "North Karachi Sector 11G", fee: 400 },
  { name: "North Karachi Sector 11H", fee: 400 },
  { name: "North Karachi Sector 11I", fee: 440 },
  { name: "North Karachi Sector 11J", fee: 430 },
  { name: "North Karachi Sector 11K", fee: 430 },
  { name: "North Karachi Sector 11L", fee: 400 },
  { name: "North Nazimabad Block A", fee: 250 },
  { name: "North Nazimabad Block B", fee: 250 },
  { name: "North Nazimabad Block C", fee: 270 },
  { name: "North Nazimabad Block D", fee: 270 },
  { name: "North Nazimabad Block E", fee: 270 },
  { name: "North Nazimabad Block F", fee: 250 },
  { name: "North Nazimabad Block G", fee: 270 },
  { name: "North Nazimabad Block H", fee: 270 },
  { name: "North Nazimabad Block I", fee: 300 },
  { name: "North Nazimabad Block J", fee: 340 },
  { name: "North Nazimabad Block K", fee: 300 },
  { name: "North Nazimabad Block L", fee: 300 },
  { name: "North Nazimabad Block M", fee: 300 },
  { name: "North Nazimabad Block N", fee: 300 },
  { name: "Orangi Town", fee: 350 },
  { name: "Pechs", fee: 200 },
  { name: "PIB Colony", fee: 270 },
  { name: "Preedy Street", fee: 200 },
  { name: "Saddar", fee: 200 },
  { name: "Shah Faisal Colony", fee: 400 },
  { name: "Shahrah-e-Faisal", fee: 250 },
  { name: "SITE Area", fee: 330 },
  { name: "Soldier Bazaar", fee: 200 },
  { name: "Surjani Town", fee: 700 },
  { name: "Tariq Road", fee: 230 },
];

export default function ShippingStep({
  onNext,
  onBack,
}: {
  onNext: () => void;
  onBack: () => void;
}) {
  const { data: session } = useSession();
  const {
    shipping, setShipping,
    selectedAddressId, setSelectedAddressId,
    areaName, setAreaName,
    deliveryFee, setDeliveryFee,
    contact,
  } = useCheckoutStore();

  const [savedAddresses, setSavedAddresses] = useState<SavedAddress[]>([]);
  const [isLoadingAddresses, setIsLoadingAddresses] = useState(false);
  const [showNewForm, setShowNewForm] = useState(false);
  const [areaSearch, setAreaSearch] = useState(areaName || "");
  const [showAreaDropdown, setShowAreaDropdown] = useState(false);
  const [areaError, setAreaError] = useState("");

  const [formData, setFormData] = useState({
    fullName: shipping.fullName || contact.fullName || "",
    phone: shipping.phone || contact.phone || "",
    country: shipping.country || "Pakistan",
    city: "Karachi",
    address: shipping.address,
    postalCode: shipping.postalCode,
    saveAddress: false,
  });
  const [errors, setErrors] = useState<Record<string, string>>({});

  const showInputFields = !isLoadingAddresses && (savedAddresses.length === 0 || showNewForm);
  const filteredAreas = KARACHI_AREAS.filter((a) =>
    a.name.toLowerCase().includes((areaSearch || "").toLowerCase())
  );

  useEffect(() => {
    if (session?.user) {
      fetchAddresses();
    } else if (session !== undefined) {
      setShowNewForm(true);
    }
  }, [session]);

  async function fetchAddresses() {
    setIsLoadingAddresses(true);
    const res = await fetch("/api/account/addresses");
    const data = await res.json();
    if (data.success) {
      setSavedAddresses(data.data);
      if (data.data.length === 0) setShowNewForm(true);
    }
    setIsLoadingAddresses(false);
  }

  function handleChange(field: string, value: string | boolean) {
    setFormData((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) setErrors((prev) => ({ ...prev, [field]: "" }));
  }

  function selectArea(area: { name: string; fee: number }) {
    setAreaName(area.name);
    setDeliveryFee(area.fee);
    setAreaSearch(area.name);
    setShowAreaDropdown(false);
    setAreaError("");
  }

  function selectAddress(addr: SavedAddress) {
    setSelectedAddressId(addr.id);
    setShowNewForm(false);
    setShipping({
      id: addr.id,
      fullName: addr.fullName,
      phone: addr.phone,
      country: addr.country,
      city: addr.city,
      address: addr.address,
      postalCode: addr.postalCode,
    });

    // Preferred path: area was stored explicitly when the address was saved.
    // Exact lookup, no guessing.
    if (addr.areaName && addr.deliveryFee) {
      setAreaName(addr.areaName);
      setDeliveryFee(addr.deliveryFee);
      setAreaSearch(addr.areaName);
      setAreaError("");
      return;
    }

    // Fallback for addresses saved before this fix: try to infer area from
    // the city field (older addresses stored the area name there) or the
    // free-text address. Match longest area names first with word
    // boundaries so "Block 1" can't falsely match inside "Block 10", etc.
    const escapeRegex = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const searchText = `${addr.city} ${addr.address}`;
    const matchedArea = [...KARACHI_AREAS]
      .sort((a, b) => b.name.length - a.name.length)
      .find((a) => new RegExp(`\\b${escapeRegex(a.name)}\\b`, "i").test(searchText));

    if (matchedArea) {
      setAreaName(matchedArea.name);
      setDeliveryFee(matchedArea.fee);
      setAreaSearch(matchedArea.name);
      setAreaError("");
    } else {
      setAreaName("");
      setDeliveryFee(0);
      setAreaSearch("");
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();

    if (!areaName) {
      setAreaError("Please select your delivery area");
      return;
    }

    if (selectedAddressId && !showNewForm) {
      onNext();
      return;
    }

    const result = checkoutShippingSchema.safeParse(formData);
    if (!result.success) {
      const fieldErrors: Record<string, string> = {};
      result.error.issues.forEach((err) => {
        if (err.path[0]) fieldErrors[err.path[0] as string] = err.message;
      });
      setErrors(fieldErrors);
      return;
    }

    setShipping({ ...result.data, city: "Karachi" });
    setSelectedAddressId(null);

    // Persist the chosen area alongside the address so future selection is
    // an exact lookup instead of text-matching.
    if (session?.user && formData.saveAddress) {
      try {
        await fetch("/api/account/addresses", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            ...result.data,
            city: "Karachi",
            areaName,
            deliveryFee,
          }),
        });
      } catch {
        // Non-fatal — order can still proceed even if saving the address fails
      }
    }

    onNext();
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <h2 className="text-lg font-bold text-[#C9C6D6] mb-1">Shipping Address</h2>
      <p className="text-[#C9C6D6] text-sm mb-5">
        Where should we deliver your order?
      </p>

     {/* -- AREA SELECTOR -- */}
      {showInputFields && (
      <div>
        <label className="block text-sm font-medium text-[#C9C6D6] mb-1.5 flex items-center gap-1.5">
          <MapPin className="w-3.5 h-3.5 text-[#C8FF1F]" /> Delivery Area
          <span className="text-red-400">*</span>
        </label>
        <div className="relative">
          <input
            type="text"
            value={areaSearch}
            onChange={(e) => {
              setAreaSearch(e.target.value);
              setShowAreaDropdown(true);
              if (!e.target.value) {
                setAreaName("");
                setDeliveryFee(0);
              }
            }}
            onFocus={() => setShowAreaDropdown(true)}
            placeholder="Search area (e.g. Gulshan, Defence, Clifton...)"
            className={`w-full bg-[#161A35] border rounded-lg px-4 py-3 text-[#C9C6D6] placeholder-[#9995AD] focus:outline-none transition-colors ${
              areaError ? "border-red-500" : "border-[rgba(201,198,214,0.14)] focus:border-[#C8FF1F]"
            }`}
            autoComplete="off"
          />

          {showAreaDropdown && filteredAreas.length > 0 && (
            <div className="absolute z-50 w-full mt-1 bg-[#161A35] border border-[rgba(201,198,214,0.14)] rounded-xl shadow-2xl max-h-56 overflow-y-auto scrollbar-thin scrollbar-track-[rgba(255,255,255,0.02)] scrollbar-thumb-[#C8FF1F]/20 hover:scrollbar-thumb-[#C8FF1F]/40">
              {filteredAreas.map((area) => (
                <button
                  key={area.name}
                  type="button"
                  onClick={() => selectArea(area)}
                  className="w-full flex items-center justify-between px-4 py-2.5 hover:bg-[#1D2244] text-left transition-colors"
                >
                  <span className="text-[#C9C6D6] text-sm">{area.name}</span>
                  <span className="text-[#C8FF1F] text-xs font-bold">
                    Rs. {area.fee}
                  </span>
                </button>
              ))}
            </div>
          )}

          {showAreaDropdown && areaSearch.length > 0 && filteredAreas.length === 0 && (
            <div className="absolute z-50 w-full mt-1 bg-[#161A35] border border-[rgba(201,198,214,0.14)] rounded-xl p-4">
              <p className="text-[#C9C6D6] text-sm text-center">No area found. Try a different search.</p>
            </div>
          )}
        </div>

        {showAreaDropdown && (
          <div className="fixed inset-0 z-40" onClick={() => setShowAreaDropdown(false)} />
        )}

        {areaError && <p className="text-red-400 text-xs mt-1">{areaError}</p>}

        {areaName && deliveryFee > 0 && (
          <div className="mt-2 inline-flex items-center gap-2 bg-[#C8FF1F]/10 border border-[#C8FF1F]/20 rounded-lg px-3 py-1.5">
            <Package className="w-3.5 h-3.5 text-[#C8FF1F]" />
            <span className="text-[#C8FF1F] text-xs font-medium">
              Delivery to {areaName}: Rs. {deliveryFee}
            </span>
          </div>
        )}
      </div>
      )}

      {/* -- FULL ADDRESS -- */}
      {showInputFields && (
      <div className="space-y-1">
        <label className="block text-sm font-medium text-[#C9C6D6] mb-1.5 flex items-center gap-1.5">
          <MapPin className="w-3.5 h-3.5" /> Full Address
          
        </label>
        <textarea
          value={formData.address}
          onChange={(e) => handleChange("address", e.target.value)}
          rows={2}
          placeholder="e.g. House 5, Street 3, Block 4, Gulshan-e-Iqbal"
          className={`w-full bg-[#161A35] border rounded-lg px-4 py-3 text-[#C9C6D6] placeholder-[#9995AD] focus:outline-none transition-colors resize-none ${
            errors.address ? "border-red-500" : "border-[rgba(201,198,214,0.14)] focus:border-[#C8FF1F]"
          }`}
        />
        {errors.address && <p className="text-red-400 text-xs mt-1">{errors.address}</p>}
      </div>
      )}

      {/* Selected saved address summary card */}
      {selectedAddressId && !showNewForm && savedAddresses.length > 0 && (
        <div className="bg-[#C8FF1F]/5 border border-[#C8FF1F]/20 rounded-xl p-4">
          <div className="flex items-center gap-2 mb-2">
            <Check className="w-4 h-4 text-[#C8FF1F]" />
            <p className="text-[#C8FF1F] text-sm font-medium">Using saved address</p>
          </div>
          <p className="text-[#C9C6D6] text-sm">{shipping.fullName}</p>
          <p className="text-[#C9C6D6] text-sm">
            {shipping.address}, {shipping.city}, {shipping.country} - {shipping.postalCode}
          </p>
          <p className="text-[#9995AD] text-sm mt-1">{shipping.phone}</p>
          {areaName && deliveryFee > 0 && (
            <div className="mt-2 inline-flex items-center gap-2 bg-[#C8FF1F]/10 border border-[#C8FF1F]/20 rounded-lg px-3 py-1.5">
              <Package className="w-3.5 h-3.5 text-[#C8FF1F]" />
              <span className="text-[#C8FF1F] text-xs font-medium">
                Delivery to {areaName}: Rs. {deliveryFee}
              </span>
            </div>
          )}
          {!areaName && (
            <p className="text-[#C8FF1F] text-xs mt-2">
              We couldn't determine your delivery area for this address — please select it below.
            </p>
          )}
        </div>
      )}

      {/* If a saved address is selected but area couldn't be resolved, let them pick it */}
      {selectedAddressId && !showNewForm && !areaName && (
        <div>
          <label className="block text-sm font-medium text-[#C9C6D6] mb-1.5 flex items-center gap-1.5">
            <MapPin className="w-3.5 h-3.5 text-[#C8FF1F]" /> Delivery Area
            <span className="text-red-400">*</span>
          </label>
          <div className="relative">
            <input
              type="text"
              value={areaSearch}
              onChange={(e) => {
                setAreaSearch(e.target.value);
                setShowAreaDropdown(true);
                if (!e.target.value) {
                  setAreaName("");
                  setDeliveryFee(0);
                }
              }}
              onFocus={() => setShowAreaDropdown(true)}
              placeholder="Search area (e.g. Gulshan, Defence, Clifton...)"
              className={`w-full bg-[#161A35] border rounded-lg px-4 py-3 text-[#C9C6D6] placeholder-[#9995AD] focus:outline-none transition-colors ${
                areaError ? "border-red-500" : "border-[rgba(201,198,214,0.14)] focus:border-[#C8FF1F]"
              }`}
              autoComplete="off"
            />
            {showAreaDropdown && filteredAreas.length > 0 && (
              <div className="absolute z-50 w-full mt-1 bg-[#161A35] border border-[rgba(201,198,214,0.14)] rounded-xl shadow-2xl max-h-56 overflow-y-auto scrollbar-thin scrollbar-track-[rgba(255,255,255,0.02)] scrollbar-thumb-[#C8FF1F]/20 hover:scrollbar-thumb-[#C8FF1F]/40">
                {filteredAreas.map((area) => (
                  <button
                    key={area.name}
                    type="button"
                    onClick={() => selectArea(area)}
                    className="w-full flex items-center justify-between px-4 py-2.5 hover:bg-[#1D2244] text-left transition-colors"
                  >
                    <span className="text-[#C9C6D6] text-sm">{area.name}</span>
                    <span className="text-[#C8FF1F] text-xs font-bold">Rs. {area.fee}</span>
                  </button>
                ))}
              </div>
            )}
            {showAreaDropdown && (
              <div className="fixed inset-0 z-40" onClick={() => setShowAreaDropdown(false)} />
            )}
          </div>
          {areaError && <p className="text-red-400 text-xs mt-1">{areaError}</p>}
        </div>
      )}

      {/* Saved addresses */}
      {session?.user && (
        <>
          {isLoadingAddresses ? (
            <div className="flex justify-center py-6">
              <Loader2 className="w-6 h-6 text-[#C8FF1F] animate-spin" />
            </div>
          ) : savedAddresses.length > 0 && (
            <div className="space-y-3">
              <p className="text-sm text-[#C9C6D6] font-medium">Saved Addresses</p>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {savedAddresses.map((addr) => (
                  <button
                    type="button"
                    key={addr.id}
                    onClick={() => selectAddress(addr)}
                    className={`text-left p-4 rounded-xl border transition-colors ${
                      selectedAddressId === addr.id
                        ? "border-[#C8FF1F] bg-[#C8FF1F]/5"
                        : "border-[rgba(201,198,214,0.14)] bg-[#161A35] hover:border-[rgba(201,198,214,0.14)]"
                    }`}
                  >
                    <div className="flex items-center justify-between mb-1">
                      <p className="text-[#C9C6D6] font-medium text-sm">{addr.fullName}</p>
                      {selectedAddressId === addr.id && (
                        <Check className="w-4 h-4 text-[#C8FF1F]" />
                      )}
                    </div>
                    <p className="text-[#C9C6D6] text-xs leading-relaxed">
                      {addr.address}, {addr.city}, {addr.country} - {addr.postalCode}
                    </p>
                    <p className="text-[#9995AD] text-xs mt-1">{addr.phone}</p>
                  </button>
                ))}
              </div>

              <button
                type="button"
                onClick={() => {
                  setShowNewForm(!showNewForm);
                  if (!showNewForm) setSelectedAddressId(null);
                }}
                className="flex items-center gap-1.5 text-[#C8FF1F] text-sm font-medium hover:text-[#B4EA10] transition-colors"
              >
                <Plus className="w-4 h-4" />
                {showNewForm ? "Hide new address form" : "Add a new address"}
              </button>
            </div>
          )}
        </>
      )}

      {/* New address form */}
      {showNewForm && (
        <div className="space-y-4 pt-2">
          <div>
            <label className="block text-sm font-medium text-[#C9C6D6] mb-1.5 flex items-center gap-1.5">
              <User className="w-3.5 h-3.5" /> Full Name
            </label>
            <input
              value={formData.fullName}
              onChange={(e) => handleChange("fullName", e.target.value)}
              placeholder="John Doe"
              className={`w-full bg-[#161A35] border rounded-lg px-4 py-3 text-[#C9C6D6] placeholder-[#9995AD] focus:outline-none transition-colors ${
                errors.fullName ? "border-red-500" : "border-[rgba(201,198,214,0.14)] focus:border-[#C8FF1F]"
              }`}
            />
            {errors.fullName && <p className="text-red-400 text-xs mt-1">{errors.fullName}</p>}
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
                errors.phone ? "border-red-500" : "border-[rgba(201,198,214,0.14)] focus:border-[#C8FF1F]"
              }`}
            />
            {errors.phone && <p className="text-red-400 text-xs mt-1">{errors.phone}</p>}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-[#C9C6D6] mb-1.5">Country</label>
              <select
                value={formData.country}
                onChange={(e) => handleChange("country", e.target.value)}
                className="w-full bg-[#161A35] border border-[rgba(201,198,214,0.14)] rounded-lg px-4 py-3 text-[#C9C6D6] focus:outline-none focus:border-[#C8FF1F] transition-colors"
              >
                {COUNTRIES.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-[#C9C6D6] mb-1.5">City</label>
              <input
                value="Karachi"
                readOnly
                className="w-full bg-[#1D2244] border border-[rgba(201,198,214,0.14)] rounded-lg px-4 py-3 text-[#C9C6D6] focus:outline-none cursor-not-allowed"
              />
              <p className="text-[#C9C6D6] text-xs mt-1">Currently delivering to Karachi only</p>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-[#C9C6D6] mb-1.5 flex items-center gap-1.5">
              <Hash className="w-3.5 h-3.5" /> Postal Code
            </label>
            <input
              value={formData.postalCode}
              onChange={(e) => handleChange("postalCode", e.target.value)}
              placeholder="75500"
              className={`w-full md:w-1/2 bg-[#161A35] border rounded-lg px-4 py-3 text-[#C9C6D6] placeholder-[#9995AD] focus:outline-none transition-colors ${
                errors.postalCode ? "border-red-500" : "border-[rgba(201,198,214,0.14)] focus:border-[#C8FF1F]"
              }`}
            />
            {errors.postalCode && <p className="text-red-400 text-xs mt-1">{errors.postalCode}</p>}
          </div>

          {session?.user && (
            <label className="flex items-center gap-2 cursor-pointer pt-1">
              <input
                type="checkbox"
                checked={formData.saveAddress}
                onChange={(e) => handleChange("saveAddress", e.target.checked)}
                className="w-4 h-4 rounded border-[rgba(201,198,214,0.14)] bg-[#161A35] text-[#C8FF1F]"
              />
              <span className="text-[#C9C6D6] text-sm">Save this address for next time</span>
            </label>
          )}
        </div>
      )}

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
          Continue to Payment
        </button>
      </div>
    </form>
  );
}