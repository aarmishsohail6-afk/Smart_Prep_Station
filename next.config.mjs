/** @type {import('next').NextConfig} */
// Expose the Google Maps keys (VITE_GOOGLE_MAPS_API_KEY ... _8) to the browser.
// They are referrer-restricted browser keys, so inlining them is expected.
const mapsKeyEnv = {};
for (const name of [
  "VITE_GOOGLE_MAPS_API_KEY",
  ...Array.from({ length: 7 }, (_, i) => `VITE_GOOGLE_MAPS_API_KEY_${i + 2}`),
]) {
  mapsKeyEnv[name] = process.env[name] ?? "";
}

const nextConfig = {
  env: mapsKeyEnv,
  experimental: {
    // The cover-PDF route reads these files at runtime; make sure they ship with the deployment.
    outputFileTracingIncludes: { "/api/admin/orders/[id]/covers": ["./assets/covers/**/*"] },
  },
  eslint: {
    ignoreDuringBuilds: true,
  },
  typescript: {
    ignoreBuildErrors: true,
  },
  images: {
    formats: ["image/avif", "image/webp"],
    remotePatterns: [
      { protocol: "https", hostname: "res.cloudinary.com" },
      { protocol: "https", hostname: "images.unsplash.com" },
      { protocol: "https", hostname: "lh3.googleusercontent.com" },
    ],
    deviceSizes: [640, 750, 828, 1080, 1200, 1920],
    imageSizes: [16, 32, 48, 64, 96, 128, 256, 384],
    minimumCacheTTL: 86400, // 24 hours image CDN cache
  },
  compress: true,
  poweredByHeader: false,
  webpack: (config, { dev }) => {
    if (dev) {
      // Avoid Windows PackFileCacheStrategy ENOENT (.pack.gz) errors while still emitting all server chunks
      config.cache = false;
    }
    return config;
  },
  async headers() {
    return [
      {
        // 1. Immutable Browser & CDN Cache for hashed static bundles in production only;
        //    in dev mode Next.js reuses filenames so caching immutable breaks hot updates.
        source: "/_next/static/:path*",
        headers: [
          {
            key: "Cache-Control",
            value:
              process.env.NODE_ENV === "production"
                ? "public, max-age=31536000, immutable"
                : "no-store, must-revalidate",
          },
        ],
      },
      {
        // 2. Optimized Image Cache for Next.js image optimizer output
        source: "/_next/image/:path*",
        headers: [
          {
            key: "Cache-Control",
            value: "public, max-age=86400, s-maxage=604800, stale-while-revalidate=86400",
          },
        ],
      },
      {
        // 3. Static assets in public folder (images, fonts, icons, favicon)
        source: "/(images|fonts|icons|favicon.ico)/:path*",
        headers: [
          {
            key: "Cache-Control",
            value: "public, max-age=31536000, immutable",
          },
        ],
      },
      {
        // 3b. 3D models + intro-animation files: browsers keep them for 7 days (the preloader relies on this).
        //     If you replace a model, give the new file a new name so visitors get it straight away.
        source: "/(models|preloader)/:path*",
        headers: [
          { key: "Cache-Control", value: "public, max-age=604800, stale-while-revalidate=86400" },
        ],
      },
      {
        // 4. Global Security Headers for performance and safety
        source: "/:path*",
        headers: [
          {
            key: "X-Content-Type-Options",
            value: "nosniff",
          },
          {
            key: "X-Frame-Options",
            value: "SAMEORIGIN",
          },
          {
            key: "Referrer-Policy",
            value: "strict-origin-when-cross-origin",
          },
        ],
      },
    ];
  },
};

export default nextConfig;