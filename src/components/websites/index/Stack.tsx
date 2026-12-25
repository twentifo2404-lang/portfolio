"use client";

import { useRef, type ReactNode } from "react";
import { useScrollProgress } from "@/components/websites/motion";

/**
 * The list of samples. On wide screens its panels stick near the top and pile up like a deck of cards;
 * as the next panel slides over, the one underneath is told how covered it is (`--cover`, 0 to 1)
 * so the stylesheet can push it back.
 */
export function Stack({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLOListElement>(null);
  useScrollProgress(ref, {
    cssVar: null,
    onProgress: (_, list) => {
      const panels = Array.from(list.children) as HTMLElement[];
      const rects = panels.map((panel) => panel.getBoundingClientRect());
      panels.forEach((panel, i) => {
        const next = rects[i + 1];
        const cover = next ? Math.min(1, Math.max(0, (rects[i].bottom - next.top) / rects[i].height)) : 0;
        panel.style.setProperty("--cover", cover.toFixed(3));
      });
    },
  });
  return (
    <ol ref={ref} className="wb-stack">
      {children}
    </ol>
  );
}
