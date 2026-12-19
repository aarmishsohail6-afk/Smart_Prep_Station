"use client";

/**
 * Google Maps loader with automatic API-key fallback.
 *
 * Keys are read from VITE_GOOGLE_MAPS_API_KEY, VITE_GOOGLE_MAPS_API_KEY_2 ... _8
 * (exposed to the browser through `env` in next.config.mjs).
 *
 * Flow: try key 1 -> if it fails (invalid, quota exceeded, auth failure,
 * timeout) try key 2 -> ... -> key 8. If every key fails the status becomes
 * "unavailable" and the UI falls back to a plain full-address text field.
 *
 * Failure signals handled:
 *  - window.gm_authFailure       (invalid key, referrer not allowed, billing...)
 *  - console quota messages      (Google logs OverQuotaMapError instead of calling
 *                                 gm_authFailure when a key runs out of quota)
 *  - script load error / timeout
 *  - reportKeyFailure()          (components call this when Places / Geocoder
 *                                 requests are rejected with a quota/denied error)
 */

import { useEffect, useState } from "react";

export type MapsStatus = "idle" | "loading" | "google" | "unavailable";

const SCRIPT_ID = "sp-google-maps-script";
const LOAD_TIMEOUT_MS = 8000;

// NOTE: these must be referenced statically so Next.js can inline them.
function getKeys(): string[] {
  return [
    process.env.VITE_GOOGLE_MAPS_API_KEY,
    process.env.VITE_GOOGLE_MAPS_API_KEY_2,
    process.env.VITE_GOOGLE_MAPS_API_KEY_3,
    process.env.VITE_GOOGLE_MAPS_API_KEY_4,
    process.env.VITE_GOOGLE_MAPS_API_KEY_5,
    process.env.VITE_GOOGLE_MAPS_API_KEY_6,
    process.env.VITE_GOOGLE_MAPS_API_KEY_7,
    process.env.VITE_GOOGLE_MAPS_API_KEY_8,
  ]
    .map((k) => (k ?? "").trim())
    .filter(Boolean);
}

let status: MapsStatus = "idle";
let version = 0; // bumps whenever the underlying google object is swapped
let started = false;
let generation = 0;
let activeKeyIndex = -1;
const listeners = new Set<() => void>();

function setStatus(next: MapsStatus) {
  status = next;
  version += 1;
  listeners.forEach((fn) => fn());
}

function cleanupScript() {
  document.getElementById(SCRIPT_ID)?.remove();
  try {
    delete (window as any).google;
  } catch {
    (window as any).google = undefined;
  }
  (window as any).gm_authFailure = undefined;
  (window as any).__spMapsLoaded = undefined;
}

// ---- quota detection through console interception -------------------------

const QUOTA_PATTERNS = [
  /overquotamaperror/i,
  /retryableerrorrequestdenied/i,
  /apitargetblockedmaperror/i,
  /you have exceeded your request quota/i,
  /over query limit/i,
  /out of quota/i,
];

function isMapsQuotaMessage(text: string): boolean {
  return /google maps/i.test(text) && QUOTA_PATTERNS.some((re) => re.test(text));
}

let consolePatched = false;
let watchedIndex = -1;
let watchedGen = -1;
let watchedFired = false;
let onQuota: ((idx: number, gen: number) => void) | null = null;

function stringifyArgs(args: unknown[]): string {
  try {
    return args
      .map((a) =>
        typeof a === "string" ? a : (a as any)?.message || JSON.stringify(a)
      )
      .join(" ");
  } catch {
    return "";
  }
}

function patchConsole() {
  if (consolePatched || typeof window === "undefined") return;
  consolePatched = true;
  const origError = console.error.bind(console);
  const origWarn = console.warn.bind(console);
  const check = (args: unknown[]) => {
    if (watchedIndex === -1 || watchedFired) return;
    const text = stringifyArgs(args);
    if (!isMapsQuotaMessage(text)) return;
    watchedFired = true;
    onQuota?.(watchedIndex, watchedGen);
  };
  console.error = (...args: unknown[]) => {
    origError(...args);
    check(args);
  };
  console.warn = (...args: unknown[]) => {
    origWarn(...args);
    check(args);
  };
}

function watchKey(idx: number, gen: number, cb: (idx: number, gen: number) => void) {
  patchConsole();
  watchedIndex = idx;
  watchedGen = gen;
  watchedFired = false;
  onQuota = cb;
}

function unwatch() {
  watchedIndex = -1;
  watchedGen = -1;
  watchedFired = false;
  onQuota = null;
}

// ---- key chain -------------------------------------------------------------

function handleLateFailure(idx: number, gen: number) {
  if (gen !== generation) return;
  console.info(`[maps] key #${idx + 1} failed after loading — switching to the next key`);
  cleanupScript();
  void advance(idx + 1, getKeys(), gen);
}

function tryKey(idx: number, apiKey: string, gen: number): Promise<boolean> {
  return new Promise((resolve) => {
    let settled = false;
    const finish = (ok: boolean) => {
      if (settled) return;
      settled = true;
      resolve(ok);
    };

    watchKey(idx, gen, (i, g) => {
      if (!settled) finish(false);
      else handleLateFailure(i, g);
    });

    (window as any).gm_authFailure = () => {
      if (gen !== generation) return;
      if (!settled) finish(false);
      else handleLateFailure(idx, gen);
    };

    const timer = setTimeout(() => {
      if (gen === generation) finish(false);
    }, LOAD_TIMEOUT_MS);

    (window as any).__spMapsLoaded = () => {
      if (gen !== generation) return;
      clearTimeout(timer);
      finish(!!(window as any).google?.maps);
    };

    const script = document.createElement("script");
    script.id = SCRIPT_ID;
    script.async = true;
    script.defer = true;
    script.src =
      `https://maps.googleapis.com/maps/api/js?key=${encodeURIComponent(apiKey)}` +
      `&libraries=places&v=weekly&callback=__spMapsLoaded`;
    script.onerror = () => {
      clearTimeout(timer);
      if (gen === generation) finish(false);
    };
    document.head.appendChild(script);
  });
}

async function advance(startIndex: number, keys: string[], gen: number) {
  if (gen !== generation) return;

  for (let i = startIndex; i < keys.length; i++) {
    if (gen !== generation) return;

    if (i > 0 || status === "google") {
      // Unmount any map using the old google object before swapping it.
      setStatus("loading");
      await new Promise((r) => setTimeout(r, 60));
      if (gen !== generation) return;
      cleanupScript();
    }

    const ok = await tryKey(i, keys[i], gen);
    if (gen !== generation) return;

    if (ok) {
      activeKeyIndex = i;
      setStatus("google"); // watchers stay armed for late failures
      return;
    }
    unwatch();
    cleanupScript();
  }

  if (gen !== generation) return;
  unwatch();
  activeKeyIndex = -1;
  setStatus("unavailable");
}

function start() {
  if (started || typeof window === "undefined") return;
  started = true;
  generation += 1;
  const gen = generation;
  const keys = getKeys();
  if (keys.length === 0) {
    setStatus("unavailable");
    return;
  }
  setStatus("loading");
  void advance(0, keys, gen);
}

/**
 * Call when a Places / Geocoder request fails. If the error looks like a
 * quota / key problem the current key is dropped and the next one is tried.
 * Returns true when the error was treated as a key failure.
 */
export function reportKeyFailure(error: unknown): boolean {
  if (status !== "google" || activeKeyIndex < 0) return false;
  const text = `${(error as any)?.code ?? ""} ${(error as any)?.status ?? ""} ${
    (error as any)?.message ?? error ?? ""
  }`;
  const looksLikeKeyProblem =
    /over_query_limit|resource_exhausted|quota|request_denied|permission|api key|not authorized|billing|429|403|referer/i.test(
      text
    );
  if (!looksLikeKeyProblem) return false;
  handleLateFailure(activeKeyIndex, generation);
  return true;
}

/** Subscribe to the provider. Starts loading on first use. */
export function useGoogleMaps(): { status: MapsStatus; version: number } {
  const [, force] = useState(0);

  useEffect(() => {
    const l = () => force((n) => n + 1);
    listeners.add(l);
    if (status === "idle") start();
    else force((n) => n + 1);
    return () => {
      listeners.delete(l);
    };
  }, []);

  return { status: status === "idle" ? "loading" : status, version };
}
