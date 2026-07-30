"use client";

import { useEffect, useState } from "react";

/** Returns true only after the component has mounted on the client.
 * Used to avoid hydration mismatches with persisted (localStorage) state. */
export function useMounted(): boolean {
  const [mounted, setMounted] = useState(false);
  // Intentional: flips to true once, after the first client render.
  // eslint-disable-next-line react-hooks/set-state-in-effect
  useEffect(() => setMounted(true), []);
  return mounted;
}
