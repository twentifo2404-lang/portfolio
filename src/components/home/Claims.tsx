"use client";

import { Pause, Play } from "lucide-react";
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, useSyncExternalStore, type CSSProperties, type PointerEvent, type ReactNode } from "react";

/**
 * The opening of the home page makes a few claims, one at a time: the headline's last line rolls through them, and a
 * deck of cards beside it shows the proof of the one that is up. This file keeps the two in step.
 *
 * Nothing here runs on a timer. The claim that is up fills a thin bar, and the end of that fill is what brings the next
 * one, so a pause is exact and costs nothing: the bar's animation is paused and the deck waits with it.
 */

type Claims = {
  count: number;
  /** The claim that is up. */
  active: number;
  /** The claim that was up just before, when the deck moved on by one: its card is the one that goes to the back. */
  left: number | null;
  /** The headline's line has rolled round to its copy of the first claim and been put back at the top. */
  landed: boolean;
  /** The visitor has not paused it, and has not asked for less motion. */
  playing: boolean;
  /** Something is in the way of moving on: the pointer or the keyboard is on the deck, or it is out of sight. */
  held: boolean;
  /** The deck is out of sight, so its films rest too. */
  away: boolean;
  /** The deck has not moved yet: its cards are still being dealt. */
  fresh: boolean;
  show: (claim: number) => void;
  next: () => void;
  toggle: () => void;
  hold: (why: string, on: boolean) => void;
  land: () => void;
};

const Ctx = createContext<Claims | null>(null);

function useClaims() {
  const claims = useContext(Ctx);
  if (!claims) throw new Error("Roll and Deck belong inside ClaimsStage");
  return claims;
}

const LESS_MOTION = "(prefers-reduced-motion: reduce)";
const watchMotion = (changed: () => void) => {
  const query = window.matchMedia(LESS_MOTION);
  query.addEventListener("change", changed);
  return () => query.removeEventListener("change", changed);
};
/** Asked of the browser at the moment it matters, not remembered: the page is first drawn before this can be known. */
const sparingNow = () => window.matchMedia(LESS_MOTION).matches || !!(navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData;

/** True where the visitor has asked for less motion, or to save data: nothing moves on, and no film starts, by itself. */
function useSparing() {
  return useSyncExternalStore(watchMotion, sparingNow, () => false);
}

export function ClaimsStage({ count, children }: { count: number; children: ReactNode }) {
  const [at, setAt] = useState<{ active: number; left: number | null; landed: boolean; fresh: boolean }>({ active: 0, left: null, landed: false, fresh: true });
  const [paused, setPaused] = useState(false);
  const [holds, setHolds] = useState<readonly string[]>([]);
  const sparing = useSparing();

  const show = useCallback((claim: number) => setAt((now) => (claim === now.active ? now : { active: claim, left: null, landed: false, fresh: false })), []);
  const next = useCallback(() => setAt((now) => ({ active: (now.active + 1) % count, left: now.active, landed: false, fresh: false })), [count]);
  const land = useCallback(() => setAt((now) => (now.landed ? now : { ...now, landed: true })), []);
  const toggle = useCallback(() => setPaused((was) => !was), []);
  const hold = useCallback(
    (why: string, on: boolean) => setHolds((now) => (now.includes(why) === on ? now : on ? [...now, why] : now.filter((held) => held !== why))),
    [],
  );

  const claims = useMemo<Claims>(
    () => ({
      count,
      ...at,
      playing: !paused && !sparing,
      held: holds.length > 0,
      away: holds.includes("away") || holds.includes("hidden"),
      show,
      next,
      toggle,
      hold,
      land,
    }),
    [count, at, paused, sparing, holds, show, next, toggle, hold, land],
  );

  return <Ctx.Provider value={claims}>{children}</Ctx.Provider>;
}

/** One line of the headline is this many times the type size tall. The same number is in globals.css. */
const LINE = 1.14;

/**
 * The headline's last line. It ends on a copy of the first claim, so going on from the last claim rolls forward onto the
 * copy; once it has landed there it is put back at the top without moving, and the loop has no seam.
 */
export function Roll({ endings }: { endings: string[] }) {
  const { active, left, count, landed, land } = useClaims();
  const round = left === count - 1 && active === 0;
  const line = round && !landed ? count : active;

  return (
    <span aria-hidden="true" className="roll text-[#ffc53d]">
      <span
        className="roll-track"
        data-still={(round && landed) || undefined}
        style={{ translate: `0 ${-line * LINE}em` }}
        onTransitionEnd={(e) => {
          if (e.target === e.currentTarget && round) land();
        }}
      >
        {[...endings, endings[0]].map((ending, i) => (
          <span key={i}>{ending}</span>
        ))}
      </span>
    </span>
  );
}

export type Card = {
  /** Where on the page the card leads. */
  href: string;
  name: string;
  fact: string;
  /** The colour of the light under the card while it is on top. */
  glow: string;
  /** What the card shows: a picture, a film, or the agent team. A film waits with its address in data-src. */
  media: ReactNode;
};

/** How many cards of the deck can be seen at once. The rest wait behind the last of these. */
const SEEN = 3;

/**
 * The deck: the card on top is the proof of the claim that is up, and the two under it show at its edge. Moving on, the
 * top card comes away to the side and goes in at the back. Under the deck: the card's name, and a row of steps that
 * fill one by one. A step can be pressed, and so can pause.
 */
export function Deck({ cards }: { cards: Card[] }) {
  const { active, left, count, playing, held, away, fresh, show, next, toggle, hold } = useClaims();
  const root = useRef<HTMLDivElement>(null);
  const sparing = useSparing();
  const top = cards[active];

  // Out of sight, the deck waits: scrolled away, or in a tab nobody is looking at.
  useEffect(() => {
    const deck = root.current;
    if (!deck) return;
    const watch = new IntersectionObserver(([entry]) => hold("away", !entry.isIntersecting), { threshold: 0.25 });
    watch.observe(deck);
    const seen = () => hold("hidden", document.hidden);
    document.addEventListener("visibilitychange", seen);
    return () => {
      watch.disconnect();
      document.removeEventListener("visibilitychange", seen);
    };
  }, [hold]);

  // Films: the card on top plays, the one under it has its film fetched, and every other rests.
  const lastTop = useRef(active);
  useEffect(() => {
    const deck = root.current;
    if (!deck) return;
    // A card that has just come up shows its film from the start, which is where the film is at its best.
    const fromTheStart = lastTop.current !== active;
    lastTop.current = active;
    deck.querySelectorAll<HTMLElement>(".deck-card").forEach((card, i) => {
      const place = (i - active + count) % count;
      // A card that was pulled about by hand and is neither on top nor on its way out is back in the stylesheet's hands.
      if (place !== 0 && i !== left) ["transform", "transition", "--from-x", "--from-r", "--to-x", "--to-r"].forEach((name) => card.style.removeProperty(name));
      card.querySelectorAll("video").forEach((film) => {
        if (sparing) return film.pause();
        if (place <= 1 && !film.getAttribute("src") && film.dataset.src) {
          film.preload = "auto";
          film.src = film.dataset.src;
        }
        if (place === 0 && !away) {
          if (fromTheStart) film.currentTime = 0;
          // A browser may refuse a film nobody pressed anything for (Safari does while saving power). Then its still stays.
          film.play().then(() => film.setAttribute("data-on", ""), () => {});
        } else {
          film.pause();
        }
      });
    });
  }, [active, left, count, away, sparing]);

  // The card on top can be taken by a finger or the mouse and thrown aside, which brings the next one.
  const grip = useRef<{ pointer: number; x: number; y: number; by: number; sideways: boolean; thrown: boolean } | null>(null);
  const take = (e: PointerEvent<HTMLAnchorElement>) => {
    if (e.pointerType === "mouse" && e.button !== 0) return;
    grip.current = { pointer: e.pointerId, x: e.clientX, y: e.clientY, by: 0, sideways: false, thrown: false };
  };
  const pull = (e: PointerEvent<HTMLAnchorElement>) => {
    const held = grip.current;
    // Where less motion is asked for, the cards are not thrown about: the steps under them still change the card.
    if (!held || held.pointer !== e.pointerId || held.thrown || sparing) return;
    const by = e.clientX - held.x;
    if (!held.sideways) {
      // Not a pull until it has gone clearly sideways: up and down is the page being scrolled.
      if (Math.abs(by) < 8 || Math.abs(by) < Math.abs(e.clientY - held.y) * 1.2) return;
      held.sideways = true;
      e.currentTarget.setPointerCapture(e.pointerId);
    }
    held.by = by;
    e.currentTarget.style.transition = "none";
    e.currentTarget.style.transform = `translateX(${by}px) rotate(${by / 30}deg)`;
  };
  const release = (e: PointerEvent<HTMLAnchorElement>) => {
    const held = grip.current;
    if (!held || held.pointer !== e.pointerId || !held.sideways || held.thrown) {
      if (held && !held.sideways) grip.current = null;
      return;
    }
    const card = e.currentTarget;
    card.style.transition = "";
    // Pulled far enough, it carries on the way it was going. Otherwise it settles back.
    if (e.type === "pointerup" && Math.abs(held.by) > Math.min(110, card.offsetWidth * 0.26)) {
      const way = Math.sign(held.by);
      card.style.setProperty("--from-x", `${held.by}px`);
      card.style.setProperty("--from-r", `${held.by / 30}deg`);
      card.style.setProperty("--to-x", `${held.by + way * card.offsetWidth * 0.45}px`);
      card.style.setProperty("--to-r", `${held.by / 30 + way * 8}deg`);
      held.thrown = true;
      // It stays where it was let go until the throw takes over from there (see settle).
      next();
    } else {
      card.style.transform = "";
    }
  };
  /** Gives a thrown card back to the stylesheet, once it is out of sight. */
  const settle = (card: HTMLElement) => ["transform", "transition", "--from-x", "--from-r", "--to-x", "--to-r"].forEach((name) => card.style.removeProperty(name));

  return (
    <div
      ref={root}
      className="deck"
      data-fresh={fresh || undefined}
      data-playing={playing || undefined}
      data-held={held || undefined}
      style={{ "--glow": top.glow } as CSSProperties}
      onPointerEnter={(e) => {
        if (e.pointerType === "mouse") hold("pointer", true);
      }}
      onPointerLeave={() => hold("pointer", false)}
      // The keyboard, not a press: a pressed step keeps the focus, and the deck should go on from it.
      onFocus={(e) => {
        if (e.target.matches(":focus-visible")) hold("focus", true);
      }}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) hold("focus", false);
      }}
    >
      <div className="deck-stack">
        {cards.map((card, i) => {
          const place = (i - active + count) % count;
          return (
            <a
              key={card.name}
              className="deck-card"
              href={card.href}
              data-place={Math.min(place, SEEN)}
              data-left={i === left || undefined}
              aria-label={`${card.name}: ${card.fact}`}
              // Only the card on top can be pressed, tabbed to or read out.
              inert={place !== 0}
              draggable={false}
              onPointerDown={take}
              onPointerMove={pull}
              onPointerUp={release}
              onPointerCancel={release}
              // A pull is not a press: the card's link is followed only when the card was not moved.
              onClick={(e) => {
                if (grip.current?.sideways) e.preventDefault();
                grip.current = null;
              }}
              onAnimationEnd={(e) => {
                if (e.animationName === "deck-toss") settle(e.currentTarget);
              }}
            >
              {card.media}
            </a>
          );
        })}
      </div>

      <div className="deck-steps" role="group" aria-label="What I build, one at a time">
        {cards.map((card, i) => (
          <button key={card.name} type="button" className="deck-step" aria-label={`Show ${card.name}`} aria-pressed={i === active} data-state={i < active ? "done" : i === active ? "now" : "next"} onClick={() => show(i)}>
            <i
              onAnimationEnd={(e) => {
                // The end of the fill is what moves the deck on. Where less motion is asked for nothing moves on by itself,
                // and that is asked of the browser here: the page's first drawing cannot know it, and animations there end at once.
                if (i === active && e.animationName === "deck-fill" && !sparingNow()) next();
              }}
            />
          </button>
        ))}
      </div>

      <div className="deck-foot">
        {/* The card's own link carries these words for a screen reader, so here they are only for the eye. */}
        <p key={active} className="deck-caption" aria-hidden="true">
          <strong className="font-display">{top.name}</strong>
          <span>{top.fact}</span>
        </p>
        <button type="button" className="deck-pause" aria-label={playing ? "Pause the cards" : "Play the cards"} onClick={toggle}>
          {playing ? <Pause size={16} fill="currentColor" strokeWidth={0} /> : <Play size={16} fill="currentColor" strokeWidth={0} />}
        </button>
      </div>
    </div>
  );
}
