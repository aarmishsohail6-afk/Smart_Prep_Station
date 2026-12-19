import { randomInt } from "node:crypto";
import { prisma } from "@/lib/prisma";

const PREFIX = "SPS-";
const FIRST_WIDTH = 6; // SPS-000000 … SPS-999999; once all 1,000,000 are used the format grows to 7 digits, and so on

function randomDigits(width: number): string {
  // cryptographically random and uniform over 0 … 10^width - 1
  return String(randomInt(0, 10 ** width)).padStart(width, "0");
}

async function usedCount(width: number): Promise<number> {
  const rows = await prisma.$queryRaw<{ c: bigint }[]>`
    SELECT COUNT(*)::bigint AS c FROM orders WHERE "orderNumber" ~ ${`^SPS-[0-9]{${width}}$`}`;
  return Number(rows[0]?.c ?? 0);
}

/**
 * A random, never-before-used order number: SPS-XXXXXX.
 * Digits are random (not sequential). When every one of the 10^6 six-digit numbers is taken, the format
 * gets one more digit (SPS-XXXXXXX), and so on.
 */
export async function generateOrderNumber(): Promise<string> {
  for (let width = FIRST_WIDTH; width < 15; width++) {
    const space = 10 ** width;
    const used = await usedCount(width);
    if (used >= space) continue; // this width is completely used up: move to the next one

    // plenty of room: a few random tries, each checked against the database
    if (used < space * 0.5) {
      for (let i = 0; i < 12; i++) {
        const candidate = PREFIX + randomDigits(width);
        const hit = await prisma.order.findUnique({ where: { orderNumber: candidate }, select: { id: true } });
        if (!hit) return candidate;
      }
    }

    // nearly full (or unlucky): pick uniformly from the numbers that are still free
    const taken = await prisma.$queryRaw<{ n: string }[]>`
      SELECT "orderNumber" AS n FROM orders WHERE "orderNumber" ~ ${`^SPS-[0-9]{${width}}$`}`;
    const set = new Set(taken.map((r: { n: string }) => r.n));
    const free = space - set.size;
    if (free <= 0) continue;
    let k = Math.floor((Number(randomDigits(width)) / space) * free); // k-th free number
    for (let v = 0; v < space; v++) {
      const candidate = PREFIX + String(v).padStart(width, "0");
      if (set.has(candidate)) continue;
      if (k-- === 0) return candidate;
    }
  }
  throw new Error("Could not generate an order number");
}
