"use client";

import { useEffect, useState } from "react";

export function useReducedMotion(): boolean {
  const [reduced, setReduced] = useState(false);

  useEffect(() => {
    const reducedMotionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReduced(reducedMotionQuery.matches);
    const handler = (e: MediaQueryListEvent) => setReduced(e.matches);
    reducedMotionQuery.addEventListener("change", handler);
    return () => reducedMotionQuery.removeEventListener("change", handler);
  }, []);

  return reduced;
}
