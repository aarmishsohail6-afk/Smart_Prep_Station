import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatPrice(amount: number | null | undefined): string {
  const num = Number(amount);
  if (isNaN(num)) return "Rs. 0";
  return `Rs. ${num.toLocaleString("en-PK")}`;
}

export function formatDate(date: Date): string {
  return new Intl.DateTimeFormat("en-PK", {
    year: "numeric",
    month: "long",
    day: "numeric",
  }).format(date);
}

export function slugify(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^\w ]+/g, "")
    .replace(/ +/g, "-");
}

export function generateOrderNumber(): string {
  const date = new Date();
  const yyyy = date.getFullYear();
  const mm = String(date.getMonth() + 1).padStart(2, "0");
  const dd = String(date.getDate()).padStart(2, "0");
  const random = Math.floor(100000 + Math.random() * 900000);
  return `SPS-${yyyy}${mm}${dd}-${random}`;
}

export function calculateDiscount(
  originalprice: number,
  salePrice: number
): number {
  if (!salePrice || salePrice >= originalprice) return 0;
  return Math.round(((originalprice - salePrice) / originalprice) * 100);
}

export function calculateOrdertotalPrice(
  subtotal: number,
  shippingCost: number = 0,
  tax: number = 0,
  discount: number = 0
): number {
  return subtotal + shippingCost + tax - discount;
}

export function truncateText(text: string, maxLength: number): string {
  if (text.length <= maxLength) return text;
  return text.substring(0, maxLength) + "...";
}

export function getInitials(name: string): string {
  return name
    .split(" ")
    .map((word) => word[0])
    .join("")
    .toUpperCase()
    .substring(0, 2);
}

export function highlightMatch(text: string, query: string): { text: string; isMatch: boolean }[] {
  if (!query) return [{ text, isMatch: false }];

  const regex = new RegExp(`(${query.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")})`, "gi");
  const parts = text.split(regex);

  return parts.map((part) => ({
    text: part,
    isMatch: part.toLowerCase() === query.toLowerCase(),
  }));
}
