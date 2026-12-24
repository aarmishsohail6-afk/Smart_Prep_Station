/** Works out which variant-matrix rows actually need a database write. */

export interface IncomingVariant {
  id?: string;
  optionIds: string[];
  price?: number | null;
  sku?: string | null;
  image?: string | null;
  isActive?: boolean;
}
export interface ExistingVariant {
  id: string;
  price: number | null;
  sku: string | null;
  image: string | null;
  isActive: boolean;
  options: { id: string }[];
}
export interface VariantUpdate {
  id: string;
  data: { price: number | null; sku: string | null; image: string | null; isActive: boolean };
  /** Only present when the variant's options changed. */
  optionIds?: string[];
}

const same = (a: string[], b: string[]) => a.length === b.length && a.every((x) => b.includes(x));

export function planMatrixSave(existing: ExistingVariant[], incoming: IncomingVariant[]) {
  const byId = new Map(existing.map((v) => [v.id, v]));
  const creates: IncomingVariant[] = [];
  const updates: VariantUpdate[] = [];
  const unknownIds: string[] = [];
  let unchanged = 0;

  for (const v of incoming) {
    const data = {
      price: v.price ?? null,
      sku: v.sku || null,
      image: v.image || null,
      isActive: v.isActive ?? true,
    };
    if (!v.id) { creates.push(v); continue; }
    const cur = byId.get(v.id);
    if (!cur) { unknownIds.push(v.id); continue; }
    const scalarsChanged =
      cur.price !== data.price || cur.sku !== data.sku || cur.image !== data.image || cur.isActive !== data.isActive;
    const optionsChanged = !same(cur.options.map((o) => o.id), v.optionIds);
    if (!scalarsChanged && !optionsChanged) { unchanged++; continue; }
    updates.push({ id: v.id, data, ...(optionsChanged ? { optionIds: v.optionIds } : {}) });
  }
  return { creates, updates, unknownIds, unchanged };
}

/** Runs `fn` over `items` with at most `limit` in flight at once. */
export async function runPool<T>(items: T[], limit: number, fn: (item: T) => Promise<void>) {
  let next = 0;
  const worker = async () => {
    while (next < items.length) await fn(items[next++]);
  };
  await Promise.all(Array.from({ length: Math.min(limit, items.length) }, worker));
}
