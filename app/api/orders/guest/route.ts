import { NextRequest } from "next/server";
import { errorResponse } from "@/lib/api-response";

// Guest orders are handled by the main /api/orders endpoint,
// which automatically detects unauthenticated sessions and
// stores guestEmail/guestName/guestPhone instead of userId.
// This route exists for explicit guest-checkout API calls.
export async function POST(req: NextRequest) {
  const url = new URL(req.url);
  const mainOrdersUrl = `${url.origin}/api/orders`;

  const body = await req.text();

  const res = await fetch(mainOrdersUrl, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body,
  });

  const data = await res.json();
  return new Response(JSON.stringify(data), {
    status: res.status,
    headers: { "Content-Type": "application/json" },
  });
}
