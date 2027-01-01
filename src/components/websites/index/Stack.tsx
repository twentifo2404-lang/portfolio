"use client";

import { createContext, useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { useScrollProgress } from "@/components/websites/motion";

/**
 * Which sample is in front: the one whose screen is most in view and least covered, or the one a visitor has just asked
 * to see a part of. Its reel plays, and the others wait.
 */
export const Front = createContext<{ front: string | null; claim: (slug: string) => void }>({ front: null, claim: () => {} });

/** How covered a card is once all that shows of it is the strip above the next card, which is narrower than the card's own margin. */
const BURIED = 0.97;

/** How long a sample that was asked for stays in front whatever is in view, while the page brings its screen back. */
const GRACE = 1400;

/**
 * The list of samples. On wide screens its panels stick near the top and pile up like a deck of cards;
 * as the next panel slides over, the card underneath is told how covered it is (`--wb-cover`, 0 to 1)
 * so the stylesheet can push it back. Only a card whose figure has changed is told: most frames that is one card.
 */
export function Stack({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLOListElement>(null);
  const [front, setFront] = useState<string | null>(null);
  // The sample in front now, and the one a visitor asked for and when: that one stays in front while any fair part of its
  // screen shows, and for a moment before that, while the page is bringing its screen into view.
  const shown = useRef<string | null>(null);
  const claimed = useRef<string | null>(null);
  const claimedAt = useRef(0);
  const later = useRef(0);
  /** What each panel's card was last told, so that a card whose figure has not changed is left alone. */
  const told = useRef(new WeakMap<HTMLElement, string>());

  /** Looks at where every panel is: says how covered each one is, and puts the right sample in front. */
  const weigh = useCallback(() => {
    const list = ref.current;
    if (!list) return;
    const panels = Array.from(list.children) as HTMLElement[];
    const rects = panels.map((panel) => panel.getBoundingClientRect());
    const screen = window.innerHeight;
    let best: string | null = null;
    let most = 0.45;
    let ofClaimed = 0;
    panels.forEach((panel, i) => {
      const next = rects[i + 1];
      const cover = next ? Math.min(1, Math.max(0, (rects[i].bottom - next.top) / rects[i].height)) : 0;
      const figure = cover.toFixed(3);
      if (told.current.get(panel) !== figure) {
        told.current.set(panel, figure);
        const card = panel.firstElementChild as HTMLElement | null;
        card?.style.setProperty("--wb-cover", figure);
        // A card with only its top edge still showing has nothing inside it left to see: the stylesheet stops drawing that.
        card?.toggleAttribute("data-buried", cover >= BURIED);
      }
      // How much of this sample's screen shows: the share of it inside the window, less what the next panel hides.
      const shot = panel.querySelector(".wb-browser")?.getBoundingClientRect();
      const slug = panel.dataset.site;
      if (!shot || !slug || shot.height === 0) return;
      const inside = Math.max(0, Math.min(shot.bottom, screen) - Math.max(shot.top, 0)) / shot.height;
      if (slug === claimed.current) ofClaimed = inside * (1 - cover);
      // The one already in front keeps its place unless another is clearly ahead.
      const showing = inside * (1 - cover) ** 2 + (slug === shown.current ? 0.1 : 0);
      if (showing > most) {
        most = showing;
        best = slug;
      }
    });
    if (claimed.current) {
      if (ofClaimed >= 0.2 || performance.now() - claimedAt.current < GRACE) return;
      claimed.current = null;
    }
    if (shown.current === best) return;
    shown.current = best;
    setFront(best);
  }, []);

  useScrollProgress(ref, { cssVar: null, onProgress: weigh });
  useEffect(() => () => window.clearTimeout(later.current), []);

  const claim = useCallback(
    (slug: string) => {
      claimed.current = slug;
      claimedAt.current = performance.now();
      if (shown.current !== slug) {
        shown.current = slug;
        setFront(slug);
      }
      // Once the page has had its moment, look again: the scrolling may have stopped with its screen out of view.
      window.clearTimeout(later.current);
      later.current = window.setTimeout(weigh, GRACE + 60);
    },
    [weigh],
  );
  const value = useMemo(() => ({ front, claim }), [front, claim]);

  return (
    <Front value={value}>
      <ol ref={ref} className="wb-stack">
        {children}
      </ol>
    </Front>
  );
}
