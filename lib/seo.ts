function getSiteUrl(): string {
  const publicUrl = process.env.NEXT_PUBLIC_SITE_URL || process.env.NEXT_PUBLIC_APP_URL;
  if (publicUrl && !publicUrl.includes("localhost") && !publicUrl.includes("127.0.0.1")) {
    return publicUrl.replace(/\/$/, "");
  }
  if (process.env.VERCEL_URL) {
    return `https://${process.env.VERCEL_URL}`.replace(/\/$/, "");
  }
  if (process.env.NEXTAUTH_URL && !process.env.NEXTAUTH_URL.includes("localhost") && !process.env.NEXTAUTH_URL.includes("127.0.0.1")) {
    return process.env.NEXTAUTH_URL.replace(/\/$/, "");
  }
  return "https://smartprepstation.store";
}

export const SITE_NAME = "Smart Prep Station";
export const SITE_URL = getSiteUrl();
export const SITE_DESCRIPTION =
  "Premium study materials and exam preparation resources for grade 9-12 students. Ace your exams with Smart Prep Station.";
export const DEFAULT_OG_IMAGE = `${SITE_URL}/og-image.png?v=2`; // ?v= busts WhatsApp/Facebook caches of the old image

export function buildTitle(title?: string): string {
  if (!title) return `${SITE_NAME} — Ace your exams`;
  return `${title} | ${SITE_NAME}`;
}

export function buildDescription(description?: string): string {
  if (!description) return SITE_DESCRIPTION;
  return description.length > 160
    ? description.substring(0, 157) + "..."
    : description;
}

export function buildCanonical(path: string): string {
  return `${SITE_URL}${path.startsWith("/") ? "" : "/"}${path}`;
}

export function buildProductMetadata({
  name,
  shortDescription,
  slug,
  imageUrl,
  price,
}: {
  name: string;
  shortDescription?: string | null;
  slug: string;
  imageUrl?: string;
  price?: number;
}) {
  const title = buildTitle(name);
  const description = buildDescription(
    shortDescription ||
      `Buy ${name} at Smart Prep Station. Premium quality study materials and resources.`
  );
  const canonical = buildCanonical(`/products/${slug}`);

  // Ensure og:image is an absolute HTTPS URL and not a video file
  let image = DEFAULT_OG_IMAGE;
  if (imageUrl) {
    const isVideo = imageUrl.match(/\.(mp4|webm|ogg|mov|mkv|avi)$/i) || imageUrl.includes("/video/upload/");
    if (!isVideo) {
      image = imageUrl.startsWith("http")
        ? imageUrl
        : `${SITE_URL}${imageUrl.startsWith("/") ? "" : "/"}${imageUrl}`;
    }
  }

  const isPng = image.toLowerCase().endsWith(".png");
  const mimeType = isPng ? "image/png" : "image/jpeg";

  return {
    title,
    description,
    alternates: { canonical },
    openGraph: {
      type: "website",
      locale: "en_PK",
      url: canonical,
      siteName: SITE_NAME,
      title,
      description,
      images: [
        {
          url: image,
          secureUrl: image,
          width: 1200,
          height: 630,
          alt: name,
          type: mimeType,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [image],
    },
  };
}

export function buildCategoryMetadata({
  name,
  description,
  slug,
  imageUrl,
}: {
  name: string;
  description?: string | null;
  slug: string;
  imageUrl?: string;
}) {
  const title = buildTitle(`${name} Products`);
  const desc = buildDescription(
    description ||
      `Shop ${name} products at Smart Prep Station. Browse our curated collection of premium study materials.`
  );
  const canonical = buildCanonical(`/${slug}`);

  let image = DEFAULT_OG_IMAGE;
  if (imageUrl) {
    const isVideo = imageUrl.match(/\.(mp4|webm|ogg|mov|mkv|avi)$/i) || imageUrl.includes("/video/upload/");
    if (!isVideo) {
      image = imageUrl.startsWith("http")
        ? imageUrl
        : `${SITE_URL}${imageUrl.startsWith("/") ? "" : "/"}${imageUrl}`;
    }
  }

  const isPng = image.toLowerCase().endsWith(".png");
  const mimeType = isPng ? "image/png" : "image/jpeg";

  return {
    title,
    description: desc,
    alternates: { canonical },
    openGraph: {
      type: "website",
      locale: "en_PK",
      title,
      description: desc,
      url: canonical,
      siteName: SITE_NAME,
      images: [
        {
          url: image,
          secureUrl: image,
          width: 1200,
          height: 630,
          alt: name,
          type: mimeType,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description: desc,
      images: [image],
    },
  };
}
