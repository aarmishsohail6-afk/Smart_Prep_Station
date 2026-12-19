"use client";

import { useEffect, useRef, useState } from "react";
import { Loader2, MapPin, Search, X } from "lucide-react";
import { isCoordinateText } from "@/lib/mapLinks";
import { reportKeyFailure, useGoogleMaps } from "@/lib/googleMapsProvider";

export interface PickedLocation {
  latitude: number;
  longitude: number;
  mapAddress: string;
}

interface Suggestion {
  id: string;
  name: string;
  address: string;
  prediction: any;
}

const KARACHI = { lat: 24.8607, lng: 67.0011 };

/**
 * Optional "pin your exact location" picker shown after the delivery area is
 * chosen. Renders nothing while Maps is unavailable (all keys failed / none
 * configured) so checkout simply keeps its plain Full Address field.
 */
export default function MapLocationPicker({
  value,
  onChange,
  onAddressPicked,
  error,
}: {
  value: PickedLocation | null;
  onChange: (loc: PickedLocation | null) => void;
  /** Lets the parent prefill the Full Address field from the pin. */
  onAddressPicked?: (address: string) => void;
  error?: string;
}) {
  const { status, version } = useGoogleMaps();

  const mapDiv = useRef<HTMLDivElement>(null);
  const mapRef = useRef<any>(null);
  const markerRef = useRef<any>(null);
  const onChangeRef = useRef(onChange);
  const onAddrRef = useRef(onAddressPicked);
  onChangeRef.current = onChange;
  onAddrRef.current = onAddressPicked;
  const valueRef = useRef(value);
  valueRef.current = value;

  const [query, setQuery] = useState("");
  const [suggestions, setSuggestions] = useState<Suggestion[]>([]);
  const [showList, setShowList] = useState(false);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState("");

  async function reverseGeocode(lat: number, lng: number): Promise<string> {
    try {
      const g = new (window as any).google.maps.Geocoder();
      const res = await g.geocode({ location: { lat, lng } });
      const results: any[] = res?.results ?? [];
      // Prefer a real street/building address; never use a plus code.
      const isPlus = (r: any) =>
        r.types?.includes("plus_code") || /^[A-Z0-9]{4}\+[A-Z0-9]{2,}/i.test(r.formatted_address ?? "");
      const good = results.filter((r) => !isPlus(r));
      const best =
        good.find((r) => r.types?.some((t: string) => ["street_address", "premise", "subpremise"].includes(t))) ||
        good.find((r) => r.types?.some((t: string) => ["route", "establishment", "point_of_interest"].includes(t))) ||
        good[0];
      return (best?.formatted_address as string) ?? "";
    } catch (e) {
      reportKeyFailure(e);
      return "";
    }
  }

  async function setPin(lat: number, lng: number, knownAddress?: string) {
    markerRef.current?.setPosition({ lat, lng });
    markerRef.current?.setMap(mapRef.current);
    mapRef.current?.panTo({ lat, lng });
    const address = knownAddress || (await reverseGeocode(lat, lng));
    if (!address || isCoordinateText(address)) {
      // No readable address for this spot: don't accept it (we only store text).
      const prev = valueRef.current;
      if (prev) {
        markerRef.current?.setPosition({ lat: prev.latitude, lng: prev.longitude });
      } else {
        markerRef.current?.setMap(null);
      }
      setMsg("Couldn't find an address for that spot — try a nearby point or search for it.");
      return;
    }
    setMsg("");
    onChangeRef.current({ latitude: lat, longitude: lng, mapAddress: address });
    onAddrRef.current?.(address);
  }

  // Build (or rebuild after a key switch) the map.
  useEffect(() => {
    if (status !== "google" || !mapDiv.current) return;
    const maps = (window as any).google?.maps;
    if (!maps) return;

    const v = valueRef.current;
    const start = v ? { lat: v.latitude, lng: v.longitude } : KARACHI;
    const map = new maps.Map(mapDiv.current, {
      center: start,
      zoom: v ? 16 : 12,
      zoomControl: true,
      streetViewControl: false,
      mapTypeControl: false,
      fullscreenControl: false,
      gestureHandling: "cooperative",
    });
    const marker = new maps.Marker({
      position: start,
      map: v ? map : null,
      draggable: true,
      title: "Drag to adjust",
    });
    mapRef.current = map;
    markerRef.current = marker;

    map.addListener("click", (e: any) => {
      void setPin(e.latLng.lat(), e.latLng.lng());
    });
    marker.addListener("dragend", (e: any) => {
      void setPin(e.latLng.lat(), e.latLng.lng());
    });

    return () => {
      maps.event.clearInstanceListeners(map);
      maps.event.clearInstanceListeners(marker);
      marker.setMap(null);
      mapRef.current = null;
      markerRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [status, version]);

  // Debounced Places autocomplete.
  useEffect(() => {
    const q = query.trim();
    if (status !== "google" || q.length < 3) {
      setSuggestions([]);
      return;
    }
    const t = setTimeout(async () => {
      setBusy(true);
      try {
        const { AutocompleteSuggestion } = await (window as any).google.maps.importLibrary("places");
        const { suggestions: preds } = await AutocompleteSuggestion.fetchAutocompleteSuggestions({
          input: q,
          includedRegionCodes: ["pk"],
          locationBias: { center: KARACHI, radius: 40000 },
        });
        setSuggestions(
          preds
            .filter((s: any) => s.placePrediction)
            .map((s: any) => ({
              id: s.placePrediction.placeId,
              name: s.placePrediction.mainText?.text || s.placePrediction.text.text,
              address: s.placePrediction.secondaryText?.text || "",
              prediction: s.placePrediction,
            }))
        );
        setShowList(true);
      } catch (e) {
        setSuggestions([]);
        reportKeyFailure(e);
      } finally {
        setBusy(false);
      }
    }, 350);
    return () => clearTimeout(t);
  }, [query, status]);

  async function pickSuggestion(s: Suggestion) {
    setShowList(false);
    setQuery("");
    setSuggestions([]);
    setMsg("");
    try {
      const place = s.prediction.toPlace();
      await place.fetchFields({ fields: ["location", "formattedAddress"] });
      mapRef.current?.setZoom(16);
      await setPin(
        place.location.lat(),
        place.location.lng(),
        place.formattedAddress || `${s.name}, ${s.address}`
      );
    } catch (e) {
      reportKeyFailure(e);
      setMsg("Couldn't load that place — try another or tap on the map.");
    }
  }

  function clearPin() {
    markerRef.current?.setMap(null);
    onChange(null);
    onAddrRef.current?.("");
  }

  // Unavailable (no keys / all exhausted): fall back to the text address only.
  if (status === "unavailable") return null;

  return (
    <div className="space-y-2">
      <label className="ck-label">
        <MapPin className="w-3.5 h-3.5 text-[var(--accent)]" /> Delivery Location
        <span className="ck-req">*</span>
      </label>

      <div className="relative">
        <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--dim)] pointer-events-none z-10" />
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onFocus={() => suggestions.length > 0 && setShowList(true)}
          onBlur={() => setTimeout(() => setShowList(false), 150)}
          placeholder="Search your street, building or landmark"
          autoComplete="off"
          disabled={status !== "google"}
          className="ck-input"
          style={{ paddingLeft: 42, paddingRight: 40 }}
        />
        {busy && (
          <Loader2 className="w-4 h-4 absolute right-3.5 top-1/2 -translate-y-1/2 text-[var(--dim)] animate-spin" />
        )}

        {showList && suggestions.length > 0 && (
          <div className="absolute z-50 w-full mt-1 bg-[var(--page)] border border-[var(--i15)] rounded-xl shadow-2xl max-h-56 overflow-y-auto">
            {suggestions.map((s) => (
              <button
                key={s.id}
                type="button"
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => pickSuggestion(s)}
                className="w-full flex items-start gap-2.5 px-4 py-2.5 hover:bg-[var(--paper-2)] text-left transition-colors"
              >
                <MapPin className="w-4 h-4 mt-0.5 shrink-0 text-[var(--accent)]" />
                <span className="min-w-0">
                  <span className="block text-sm text-[var(--ink)] truncate">{s.name}</span>
                  {s.address && (
                    <span className="block text-xs text-[var(--dim)] truncate">{s.address}</span>
                  )}
                </span>
              </button>
            ))}
          </div>
        )}
      </div>

      <div
        className="relative rounded-xl overflow-hidden border border-[var(--i15)] bg-[var(--paper-2)]"
        style={{ height: 240 }}
      >
        <div ref={mapDiv} className="absolute inset-0" />
        {status !== "google" && (
          <div className="absolute inset-0 flex items-center justify-center text-[var(--dim)] text-sm gap-2">
            <Loader2 className="w-4 h-4 animate-spin" /> Loading map…
          </div>
        )}
      </div>

      {msg && <p className="ck-err text-xs">{msg}</p>}
      {error && !value && <p className="ck-err text-xs">{error}</p>}

      {value && !isCoordinateText(value.mapAddress) ? (
        <div className="ck-tag !flex !items-start !rounded-xl w-full justify-between">
          <span className="flex items-start gap-2 min-w-0">
            <MapPin className="w-3.5 h-3.5 mt-0.5 shrink-0 text-[var(--accent)]" />
            <span className="text-[var(--accent)] text-xs font-medium break-words">
              Pinned: {value.mapAddress}
            </span>
          </span>
          <button
            type="button"
            onClick={clearPin}
            aria-label="Remove pin"
            className="shrink-0 text-[var(--accent)] hover:text-[var(--ink)]"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      ) : (
        <p className="text-[var(--dim)] text-xs">Type your address above and select it, or tap the map to adjust the pin.</p>
      )}
    </div>
  );
}
