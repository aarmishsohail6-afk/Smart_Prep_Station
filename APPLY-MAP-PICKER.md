# Checkout map location picker — apply guide

1. Unzip over the project root (keeps folder structure; overwrites 13 files, adds 5).
2. Add your keys to `.env` / `.env.local` (and to Vercel env vars):
   VITE_GOOGLE_MAPS_API_KEY, VITE_GOOGLE_MAPS_API_KEY_2 ... _8
   (next.config.mjs now exposes them to the browser.)
3. Database (new nullable columns on order_addresses: latitude, longitude, mapAddress):
   npx prisma migrate deploy      # or: npx prisma db push
   npx prisma generate
4. Restart `npm run dev` (env + next.config changes need a restart).

Google Cloud: enable "Maps JavaScript API", "Places API (New)" and "Geocoding API" on each key,
and restrict each key by HTTP referrer to your domain(s) + localhost.

## Behaviour
- Picker appears right after a delivery area is chosen (shipping step).
- Search (Places autocomplete), click map, drag pin, or "Use my location".
- Key N fails (invalid / auth / quota / timeout / Places or Geocoder quota error) -> key N+1 is loaded automatically.
- All keys fail or none set -> picker is hidden; customer just types the Full Address.
- Delivery fee still depends only on the delivery area.
- Pin is saved on the order and shown in: review step, order confirmation, account order detail,
  track order, admin order detail (Google Maps link) and the invoice PDF (address, coordinates, link).
