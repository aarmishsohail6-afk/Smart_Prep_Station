interface Props {
  product: {
    name: string;
    description?: string;
    regularPrice: number;
    salePrice?: number;
    media: { url: string }[];
    avgRating: number;
    _count: { reviews: number };
  };
}

export default function ProductJsonLd({ product }: Props) {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    description: product.description,
    image: product.media[0]?.url,
    offers: {
      "@type": "Offer",
      price: product.salePrice || product.regularPrice,
      priceCurrency: "PKR",
      availability:
        "https://schema.org/InStock",
    },
    ...(product._count.reviews > 0 && {
      aggregateRating: {
        "@type": "AggregateRating",
        ratingValue: product.avgRating,
        reviewCount: product._count.reviews,
      },
    }),
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
    />
  );
}