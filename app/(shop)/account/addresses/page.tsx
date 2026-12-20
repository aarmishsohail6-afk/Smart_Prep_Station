"use client";
import { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Loader2, Plus, Trash2, MapPin, AlertCircle } from "lucide-react";
import MapLocationPicker, { type PickedLocation } from "@/components/shop/MapLocationPicker";
import AreaNotFound from "@/components/shop/AreaNotFound";
import { useGoogleMaps } from "@/lib/googleMapsProvider";
import { isCoordinateText } from "@/lib/mapLinks";
import { formatShippingAddress } from "@/lib/formatAddress";
import "./addresses-map.css";


const addressSchema = z.object({
  fullName: z.string().min(2, "Full name is required"),
  phone: z.string().min(10, "Valid phone is required"),
  country: z.string(),
  city: z.string().min(2, "City is required"),
  address: z.string().min(5, "Address is required"),
  isDefault: z.boolean(),
});

type AddressForm = z.infer<typeof addressSchema>;
type Address = AddressForm & { id: string };

const KARACHI_AREAS = [
  "Ancholi","Bahadurabad","Baldia Town","Bin Qasim","Buffer Zone","Cantt Station","City Station",
  "Clifton Block 1","Clifton Block 2","Clifton Block 3","Clifton Block 4","Clifton Block 5",
  "Clifton Block 6","Clifton Block 7","Clifton Block 8","Clifton Block 9",
  "Defence Phase 1","Defence Phase 2","Defence Phase 4","Defence Phase 5","Defence Phase 6",
  "Defence Phase 7","Defence Phase 8","Drigh Road","Empress Market",
  "Federal B Area Block 1","Federal B Area Block 2","Federal B Area Block 3","Federal B Area Block 4",
  "Federal B Area Block 5","Federal B Area Block 6","Federal B Area Block 7","Federal B Area Block 8",
  "Federal B Area Block 9","Federal B Area Block 10","Federal B Area Block 11","Federal B Area Block 12",
  "Federal B Area Block 13","Federal B Area Block 14","Federal B Area Block 15","Federal B Area Block 16",
  "Federal B Area Block 17","Federal B Area Block 18","Federal B Area Block 19","Federal B Area Block 20",
  "Garden","Gulberg","Gulistan-e-Jauhar Block 1","Gulistan-e-Jauhar Block 2","Gulistan-e-Jauhar Block 3",
  "Gulistan-e-Jauhar Block 4","Gulistan-e-Jauhar Block 5","Gulistan-e-Jauhar Block 6",
  "Gulistan-e-Jauhar Block 7","Gulistan-e-Jauhar Block 8","Gulistan-e-Jauhar Block 9",
  "Gulistan-e-Jauhar Block 10","Gulistan-e-Jauhar Block 11","Gulistan-e-Jauhar Block 12",
  "Gulistan-e-Jauhar Block 13","Gulistan-e-Jauhar Block 14","Gulistan-e-Jauhar Block 15",
  "Gulistan-e-Jauhar Block 16","Gulistan-e-Jauhar Block 17","Gulistan-e-Jauhar Block 18",
  "Gulistan-e-Jauhar Block 19","Gulistan-e-Jauhar Block 20",
  "Gulshan-e-Iqbal Block 1","Gulshan-e-Iqbal Block 2","Gulshan-e-Iqbal Block 3","Gulshan-e-Iqbal Block 4",
  "Gulshan-e-Iqbal Block 5","Gulshan-e-Iqbal Block 6","Gulshan-e-Iqbal Block 7","Gulshan-e-Iqbal Block 10",
  "Gulshan-e-Iqbal Block 11","Gulshan-e-Iqbal Block 13","Gulshan-e-Iqbal Block 14","Gulshan-e-Iqbal Block 15",
  "Gulshan-e-Iqbal Block 16","Gulshan-e-Iqbal Block 17","Gulshan-e-Iqbal Block 18","Gulshan-e-Iqbal Block 19",
  "Gulzar-e-Hijri","Hawksbay","I.I. Chundrigar Road","Jamshed Town","Karachi University","Keamari",
  "Kharadar","Korangi","Korangi Industrial Area","Landhi","Liaquatabad","Lyari","M.A. Jinnah Road",
  "Malir","Malir Cantt","Manghopir","Maripur","Model Colony","Nazimabad","Nazimabad Block 1",
  "Nazimabad Block 2","Nazimabad Block 3","Nazimabad Block 4","New Karachi",
  "North Karachi Sector 5A","North Karachi Sector 5B","North Karachi Sector 5C","North Karachi Sector 5D",
  "North Karachi Sector 7A","North Karachi Sector 7B","North Karachi Sector 7C","North Karachi Sector 7D",
  "North Karachi Sector 11A","North Karachi Sector 11B","North Karachi Sector 11C","North Karachi Sector 11D",
  "North Karachi Sector 11E","North Karachi Sector 11F","North Karachi Sector 11G","North Karachi Sector 11H",
  "North Karachi Sector 11I","North Karachi Sector 11J","North Karachi Sector 11K","North Karachi Sector 11L",
  "North Nazimabad Block A","North Nazimabad Block B","North Nazimabad Block C","North Nazimabad Block D",
  "North Nazimabad Block E","North Nazimabad Block F","North Nazimabad Block G","North Nazimabad Block H",
  "North Nazimabad Block I","North Nazimabad Block J","North Nazimabad Block K","North Nazimabad Block L",
  "North Nazimabad Block M","North Nazimabad Block N","Orangi Town","Pechs","PIB Colony","Preedy Street",
  "Saddar","Shah Faisal Colony","Shahrah-e-Faisal","SITE Area","Soldier Bazaar","Surjani Town","Tariq Road",
];

export default function AddressesPage() {
  const [addresses, setAddresses] = useState<Address[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isAdding, setIsAdding] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState("");
  const [areaSearch, setAreaSearch] = useState("");
  const [showAreaDropdown, setShowAreaDropdown] = useState(false);
  const [selectedArea, setSelectedArea] = useState("");
  const [areaError, setAreaError] = useState("");
  const [mapLocation, setMapLocation] = useState<PickedLocation | null>(null);
  const [mapError, setMapError] = useState("");
  // Same fallback chain as checkout: Maps loading -> map picker, key failures
  // move to the next key, and when every key fails we show a typed address box.
  const { status: mapsStatus } = useGoogleMaps();
  const usingMap = mapsStatus !== "unavailable";

  const { register, handleSubmit, reset, setValue, formState: { errors } } =
    useForm<AddressForm>({
      resolver: zodResolver(addressSchema),
      defaultValues: { country: "Pakistan", isDefault: false },
    });

  useEffect(() => {
    fetchAddresses();
  }, []);

  async function fetchAddresses() {
    const res = await fetch("/api/account/addresses");
    const data = await res.json();
    if (data.success) setAddresses(data.data);
    setIsLoading(false);
  }

  async function onSubmit(data: AddressForm) {
    if (!selectedArea) {
      setAreaError("Please select a delivery area");
      return;
    }
    setAreaError("");

    if (usingMap && (!mapLocation || isCoordinateText(mapLocation.mapAddress))) {
      setMapError("Please pin your delivery location on the map");
      return;
    }
    setMapError("");

    // Single source of truth: the pinned map address replaces the typed one
    const payload = usingMap && mapLocation ? { ...data, address: mapLocation.mapAddress } : data;

    setIsSaving(true);
    setError("");
    const res = await fetch("/api/account/addresses", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const result = await res.json();
    if (res.ok) {
      await fetchAddresses();
      setIsAdding(false);
      reset();
      resetAreaAndMap();
    } else {
      setError(result.error || "Something went wrong.");
    }
    setIsSaving(false);
  }

  function resetAreaAndMap() {
    setAreaSearch("");
    setSelectedArea("");
    setAreaError("");
    setMapLocation(null);
    setMapError("");
  }

  // Show the area error even when other fields fail validation first
  function onFormSubmit(e: React.FormEvent<HTMLFormElement>) {
    if (!selectedArea) setAreaError("Please select a delivery area");
    return handleSubmit(onSubmit)(e);
  }

  async function deleteAddress(id: string) {
    if (!confirm("Delete this address?")) return;
    await fetch(`/api/account/addresses/${id}`, { method: "DELETE" });
    setAddresses(addresses.filter((a) => a.id !== id));
  }

  if (isLoading) {
    return (
      <div className="acct-addrs">
        {[0, 1].map((i) => (
          <div key={i} className="acct-skel" style={{ height: 190 }} />
        ))}
      </div>
    );
  }

  const filteredAreas = KARACHI_AREAS.filter((a) =>
    a.toLowerCase().includes(areaSearch.toLowerCase())
  );
  // In map mode the street field is hidden, so surface its error on the map instead
  const mapErrorText =
    mapError || (usingMap && errors.address ? "Please pin your delivery location on the map" : "");

  return (
    <div className="acct-stack">
      {isAdding && (
        <section className="acct-card acct-newaddr">
          <div className="acct-sec-h">
            <div>
              <p className="eyebrow">New address</p>
              <h2>
                Where should we <em>deliver?</em>
              </h2>
            </div>
          </div>

          {error && (
            <div className="acct-banner err" role="alert">
              <AlertCircle size={17} />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={onFormSubmit} noValidate>
            <div className="acct-form-grid">
              <label className="acct-field">
                <span className="lb">Full name *</span>
                <input {...register("fullName")} className={`acct-input ${errors.fullName ? "err" : ""}`} autoComplete="name" />
                {errors.fullName && <p className="acct-msg">{errors.fullName.message}</p>}
              </label>
              <label className="acct-field">
                <span className="lb">Phone *</span>
                <input {...register("phone")} type="tel" className={`acct-input ${errors.phone ? "err" : ""}`} autoComplete="tel" />
                {errors.phone && <p className="acct-msg">{errors.phone.message}</p>}
              </label>

              <div className="acct-field">
                <span className="lb">Area *</span>
                <div className="acct-drop">
                  <input
                    type="text"
                    value={areaSearch}
                    onChange={(e) => {
                      setAreaSearch(e.target.value);
                      setShowAreaDropdown(true);
                      // Editing the text invalidates the previous pick: choose from the list
                      if (e.target.value !== selectedArea) setSelectedArea("");
                    }}
                    onFocus={() => setShowAreaDropdown(true)}
                    placeholder="Search area (e.g. Gulshan, Clifton…)"
                    autoComplete="off"
                    className={`acct-input ${areaError ? "err" : ""}`}
                  />
                  {showAreaDropdown && areaSearch.length > 0 && (
                    <>
                      <div className="acct-drop-veil" onClick={() => setShowAreaDropdown(false)} />
                      <div className="menu">
                        {filteredAreas.length > 0 ? (
                          filteredAreas.map((area) => (
                            <button
                              key={area}
                              type="button"
                              onClick={() => {
                                setSelectedArea(area);
                                setAreaSearch(area);
                                setValue("city", area);
                                setShowAreaDropdown(false);
                                setAreaError("");
                              }}
                            >
                              {area}
                            </button>
                          ))
                        ) : (
                          <AreaNotFound query={areaSearch} />
                        )}
                      </div>
                    </>
                  )}
                </div>
                {areaError && <p className="acct-msg">{areaError}</p>}
              </div>
            </div>

            {/* Map pin appears once a delivery area is chosen (same as checkout) */}
            {selectedArea && usingMap && (
              <div style={{ marginBottom: 18 }}>
                <MapLocationPicker
                  value={mapLocation}
                  error={mapErrorText}
                  onChange={(loc) => {
                    setMapLocation(loc);
                    if (loc) setMapError("");
                  }}
                  onAddressPicked={(addr) => {
                    // The pinned address IS the street address (single value)
                    setValue("address", addr, { shouldValidate: !!addr });
                  }}
                />
              </div>
            )}

            {/* Typed street address: only when Google Maps is unavailable */}
            {!usingMap && (
              <label className="acct-field">
                <span className="lb">Street address *</span>
                <input {...register("address")} className={`acct-input ${errors.address ? "err" : ""}`} autoComplete="street-address" />
                {errors.address && <p className="acct-msg">{errors.address.message}</p>}
              </label>
            )}

            <label className="acct-check" htmlFor="isDefault">
              <input {...register("isDefault")} type="checkbox" id="isDefault" />
              Set as my default address
            </label>

            <div className="acct-actions">
              <button type="submit" disabled={isSaving} className="btn-paper">
                {isSaving ? <Loader2 size={16} className="animate-spin" /> : "Save address"}
              </button>
              <button
                type="button"
                className="btn-paper-ghost"
                onClick={() => {
                  setIsAdding(false);
                  reset();
                  resetAreaAndMap();
                }}
              >
                Cancel
              </button>
            </div>
          </form>
        </section>
      )}

      {addresses.length === 0 && !isAdding ? (
        <section className="acct-card acct-empty">
          <div className="badge-ic"><MapPin size={34} /></div>
          <h3>
            No addresses <em>saved.</em>
          </h3>
          <p>Add a delivery address once and check out faster every time.</p>
          <button onClick={() => setIsAdding(true)} className="btn-paper">
            <Plus size={16} /> Add an address
          </button>
        </section>
      ) : (
        <div className="acct-addrs">
          {addresses.map((addr, i) => (
            <article key={addr.id} className="acct-addr acct-in" style={{ ["--d" as string]: Math.min(i, 8) }}>
              {addr.isDefault && <span className="acct-stamp">Default</span>}
              <div className="nm">{addr.fullName}</div>
              <p>{formatShippingAddress(addr)}</p>
              <p className="ph">{addr.phone}</p>
              <div className="foot">
                <button onClick={() => deleteAddress(addr.id)} className="acct-iconbtn" aria-label="Delete address">
                  <Trash2 size={16} />
                </button>
              </div>
            </article>
          ))}
          {!isAdding && (
            <button onClick={() => setIsAdding(true)} className="acct-addr-add">
              <span className="plus"><Plus size={20} /></span>
              <span>Add a new address</span>
            </button>
          )}
        </div>
      )}
    </div>
  );
}
