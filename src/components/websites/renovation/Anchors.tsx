"use client";

import { useEffect } from "react";
import { prefersReducedMotion } from "@/components/websites/motion";

/** Makes the page's own #links glide to their section instead of jumping, and moves the keyboard there with them. */
export function Anchors() {
  useEffect(() => {
    const onClick = (event: MouseEvent) => {
      const link = (event.target as Element | null)?.closest<HTMLAnchorElement>('.siap a[href^="#"]');
      if (!link || link.hasAttribute("data-demo") || event.metaKey || event.ctrlKey || event.shiftKey) return;
      const target = document.getElementById(link.hash.slice(1));
      if (!target) return;
      event.preventDefault();
      target.scrollIntoView({ behavior: prefersReducedMotion() ? "auto" : "smooth", block: "start" });
      target.tabIndex = -1;
      target.focus({ preventScroll: true });
    };
    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, []);
  return null;
}
