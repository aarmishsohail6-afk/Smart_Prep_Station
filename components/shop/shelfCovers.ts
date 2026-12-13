/** The cover art the shelf books use; products without a cover of their own borrow one. */
export const SHELF_COVERS = ["/images/covers/physics.jpg", "/images/covers/english.jpg", "/images/covers/urdu.jpg"];

export function coverFor(key: string): string {
  let h = 0;
  for (const ch of key) h = (h * 31 + ch.charCodeAt(0)) % 997;
  return SHELF_COVERS[h % SHELF_COVERS.length];
}
