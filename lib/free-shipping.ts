/** Shared (client + server). threshold <= 0 means "free shipping is switched off". */
export function qualifiesForFreeShipping(subtotal: number, threshold: number): boolean {
  return threshold > 0 && subtotal >= threshold;
}

export function formatThreshold(n: number): string {
  return `PKR ${Math.round(n).toLocaleString("en-US")}`;
}
