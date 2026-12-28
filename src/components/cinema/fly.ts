import { useSyncExternalStore } from "react";
import { prefersReducedMotion } from "@/components/websites/motion";

/**
 * Makes an element that has just appeared seem to have come from somewhere else on the screen: it starts over the
 * rectangle `from` and settles where it really is. This is how a screen leaves the ring, or a film leaves its strip,
 * to become the big screen of a closer look. Does nothing where the visitor has asked for less motion.
 */
export function flyFrom(el: HTMLElement | null, from: DOMRect | null, ms = 560) {
  if (!el || !from || !from.width || prefersReducedMotion()) return;
  const to = el.getBoundingClientRect();
  if (!to.width || !to.height) return;
  el.animate(
    [
      { transformOrigin: "0 0", transform: `translate(${from.left - to.left}px, ${from.top - to.top}px) scale(${from.width / to.width}, ${from.height / to.height})` },
      { transformOrigin: "0 0", transform: "none" },
    ],
    { duration: ms, easing: "cubic-bezier(0.16, 1, 0.3, 1)" },
  );
}

const never = () => () => {};

/** False on the server and for the first paint, true once the page has woken up. For motion that needs its script. */
export function useAwake() {
  return useSyncExternalStore(
    never,
    () => true,
    () => false,
  );
}
