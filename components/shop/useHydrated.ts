import { useEffect, useState } from "react";
/** true after the first client render, so persisted store data never causes a hydration mismatch */
export function useHydrated() {
  const [h, setH] = useState(false);
  useEffect(() => setH(true), []);
  return h;
}
