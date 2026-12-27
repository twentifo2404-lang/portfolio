/**
 * The two things about the screen that "How a job runs" asks: is there room to stand things side by side, and has the
 * visitor asked for less motion. Each comes as the pair that useSyncExternalStore takes.
 */

/** The stylesheet stands the photograph beside the rules, and the diary's photographs beside one another, from the same width. */
export const SIDE_BY_SIDE = "(min-width: 560px)";
const LESS_MOTION = "(prefers-reduced-motion: reduce)";

const watch = (query: string) => (onChange: () => void) => {
  const list = window.matchMedia(query);
  list.addEventListener("change", onChange);
  return () => list.removeEventListener("change", onChange);
};
const ask = (query: string) => () => window.matchMedia(query).matches;

export const watchWidth = watch(SIDE_BY_SIDE);
export const isSideBySide = ask(SIDE_BY_SIDE);
export const watchMotion = watch(LESS_MOTION);
export const wantsLessMotion = ask(LESS_MOTION);
