/**
 * Storefront display order.
 *
 *   1. every bundle product first, then every non-bundle product
 *   2. inside each of those two blocks: Past Papers, Notes, Model Papers, SLOs
 *      (whether the product is a "subject" product or a "bundle" product)
 *   3. anything that is not one of those four types (new products) comes after them
 *   4. ties are broken by creation date, oldest first, so newly added products
 *      simply join the end of their block in the order they were created
 *
 * The product name is never used for ordering.
 */

export type OrderableProduct = {
  name: string;
  slug: string;
  isBundleDeal: boolean;
  createdAt: Date | string;
};

/** 0 = Past Papers, 1 = Notes, 2 = Model Papers, 3 = SLOs, 4 = anything else */
export function productTypeRank(p: { name: string; slug: string }): number {
  const text = ` ${p.name} ${p.slug} `.toLowerCase().replace(/[^a-z0-9]+/g, " ");
  if (/\bpast\b/.test(text)) return 0;
  if (/\bnotes?\b/.test(text)) return 1;
  if (/\bmodel\b/.test(text)) return 2;
  if (/\bslos?\b/.test(text)) return 3;
  return 4;
}

export function compareProducts(a: OrderableProduct, b: OrderableProduct): number {
  const bundle = Number(!a.isBundleDeal) - Number(!b.isBundleDeal);
  if (bundle !== 0) return bundle;
  const type = productTypeRank(a) - productTypeRank(b);
  if (type !== 0) return type;
  return new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
}

export function sortProducts<T extends OrderableProduct>(items: T[]): T[] {
  return [...items].sort(compareProducts);
}
