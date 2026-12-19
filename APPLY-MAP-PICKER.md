# Checkout map location picker — apply guide

1. Unzip over the project root (keeps folder structure; overwrites 13 files, adds 5).
2. Add your keys to `.env` / `.env.local` (and to Vercel env vars):
   VITE_GOOGLE_MAPS_API_KEY, VITE_GOOGLE_MAPS_API_KEY_2 ... _8
   (next.config.mjs now exposes them to the browser.)
3. Database (new nullable columns on order_addresses: latitude, longitude, mapAddress):
   npx prisma migrate deploy      # (dev: npx prisma migrate dev)  or: npx prisma db push
   # Already ran an earlier version? Run it again: the new migration adds the "areaName" column.
   npx prisma generate
4. Restart `npm run dev` (env + next.config changes need a restart).

Google Cloud: enable "Maps JavaScript API", "Places API (New)" and "Geocoding API" on each key,
and restrict each key by HTTP referrer to your domain(s) + localhost.

## Behaviour
- After a delivery area is chosen, the shipping step shows ONE of two inputs:
  - Maps loading -> "Loading map..." only (no address box)
  - Maps available -> map picker (required). The pinned address is saved as the order's full address.
  - Maps unavailable (no keys / all 8 failed) -> plain Full Address text box (required)
- Either way the result is stored in the same field (order address), so admin, invoice, emails,
  confirmation, account and tracking pages show it with no special handling.
  When a pin was used, those pages also show a "View pinned location on Google Maps" link (lat/lng saved too).
- Key N fails (invalid / auth / quota / timeout / Places or Geocoder error) -> key N+1 loads automatically.
- Delivery fee still depends only on the delivery area.
- Saved addresses (logged-in users) already have a full address, so they skip the picker.
