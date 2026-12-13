import { NextRequest, NextResponse } from "next/server";

interface RateLimitRecord {
  count: number;
  resetAt: number;
}

// In-memory sliding window rate limiter
const store = new Map<string, RateLimitRecord>();

/**
 * Rate limit a request by IP address.
 * @param req - The incoming NextRequest
 * @param limit - Maximum requests allowed in the time window
 * @param windowMs - Time window in milliseconds (default 60,000ms = 1 minute)
 * @returns NextResponse with status 429 if rate-limited, null if allowed
 */
export function rateLimit(
  req: NextRequest,
  limit = 20,
  windowMs = 60_000
): NextResponse | null {
  const ip =
    req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    req.headers.get("x-real-ip") ||
    "127.0.0.1";

  const key = `${ip}:${req.nextUrl.pathname}`;
  const now = Date.now();

  const record = store.get(key);

  if (!record || now > record.resetAt) {
    store.set(key, { count: 1, resetAt: now + windowMs });
    return null;
  }

  if (record.count >= limit) {
    return NextResponse.json(
      { success: false, error: "Too many requests. Please try again shortly." },
      {
        status: 429,
        headers: {
          "Retry-After": String(Math.ceil((record.resetAt - now) / 1000)),
          "X-RateLimit-Limit": String(limit),
          "X-RateLimit-Remaining": "0",
        },
      }
    );
  }

  record.count++;
  return null;
}

// Background cleanup every 5 minutes to prevent memory leaks
if (typeof setInterval !== "undefined") {
  const cleanupTimer = setInterval(() => {
    const now = Date.now();
    store.forEach((record, key) => {
      if (now > record.resetAt) {
        store.delete(key);
      }
    });
  }, 5 * 60_000);
  if (cleanupTimer.unref) cleanupTimer.unref();
}

