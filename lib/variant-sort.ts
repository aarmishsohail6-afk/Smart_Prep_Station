/**
 * Display order for variant options.
 * Grade options (IX, X, XI, XII) are shown in grade order no matter what
 * order they were created in. Anything else keeps its original order.
 */
const ROMAN: Record<string, number> = {
  I: 1, II: 2, III: 3, IV: 4, V: 5, VI: 6, VII: 7, VIII: 8, IX: 9, X: 10, XI: 11, XII: 12,
};

const gradeRank = (v: string): number | undefined => {
  const key = v.trim().toUpperCase().replace(/^(GRADE|CLASS)\s+/, "");
  return ROMAN[key];
};

export function sortVariantOptions<T extends { value: string }>(options: T[]): T[] {
  if (options.length < 2) return options;
  const ranks = options.map((o) => gradeRank(o.value));
  if (ranks.some((r) => r === undefined)) return options; // not a grade group
  return options
    .map((o, i) => ({ o, r: ranks[i] as number }))
    .sort((a, b) => a.r - b.r)
    .map((x) => x.o);
}

export function sortVariantGroups<G extends { options: { value: string }[] }>(groups: G[]): G[] {
  return groups.map((g) => ({ ...g, options: sortVariantOptions(g.options) }));
}
