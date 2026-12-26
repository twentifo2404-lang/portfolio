"use client";

import { useEffect, useRef, useState, useSyncExternalStore, type CSSProperties, type KeyboardEvent, type PointerEvent } from "react";
import { prefersReducedMotion, Reveal, useNow } from "@/components/websites/motion";
import { Photo } from "@/components/websites/parts";
import { addDays, klToday, lastHandover, sayDate } from "./dates";
import { diary, IMG, JOB } from "./data";

/** Every working day of the job, numbered with the weekends counted: 1 to 5, then 8 to 12, and so on to 54. A photograph went out on each. */
const WORKING = Array.from({ length: JOB.weeks * 5 }, (_, i) => Math.floor(i / 5) * 7 + (i % 5) + 1);
const SHOWN = new Set(diary.map((entry) => entry.day));

/** How long the pointer rests on a photograph before it opens, so that crossing the strip does not open all six on the way. */
const REST = 70;

/** The photograph that stands open until someone chooses another: the tiler's hands, with strips of the others on both sides of it. */
const AT_REST = 3;

/** Where the six stand side by side. The stylesheet draws them that way from the same width. */
const SIDE_BY_SIDE = "(min-width: 560px)";
const watchWidth = (onChange: () => void) => {
  const query = window.matchMedia(SIDE_BY_SIDE);
  query.addEventListener("change", onChange);
  return () => query.removeEventListener("change", onChange);
};

/**
 * The site diary of the kitchen on the sheet: six of the photographs its owner was sent, and the two lines that came with each.
 * Where there is room they stand side by side as strips, and the one you point at opens; on a phone they are a row to swipe through.
 * Over them are the eight weeks to scale, with a flag on the day of the photograph that is open.
 * The dates are real ones, counted back from the Friday just gone as if that had been handover day.
 */
export function Diary() {
  const now = useNow(60000);
  const began = now ? addDays(lastHandover(klToday(now)), 1 - JOB.days) : null;
  // Nobody has chosen yet: side by side that leaves the one at rest open, and swiped through, the first in the row.
  const sideBySide = useSyncExternalStore(watchWidth, () => window.matchMedia(SIDE_BY_SIDE).matches, () => true);
  const [chosen, setChosen] = useState<number | null>(null);
  const open = chosen ?? (sideBySide ? AT_REST : 0);
  const list = useRef<HTMLOListElement>(null);
  // The pointer: where it last was, which photograph it is resting on and about to open (-1 for none), and the timer of that rest.
  const pointer = useRef([-1, -1]);
  const waiting = useRef(-1);
  const resting = useRef(0);

  /** True where the photographs are wider than their row, which is how a phone shows them. */
  const swiped = () => {
    const el = list.current;
    return !!el && el.scrollWidth > el.clientWidth + 1;
  };

  // Swiped through, the open photograph is whichever has come to the left edge.
  useEffect(() => {
    const el = list.current;
    if (!el) return;
    let frame = 0;
    const read = () => {
      frame = 0;
      const cards = el.children;
      if (cards.length < 2 || el.scrollWidth <= el.clientWidth + 1) return;
      const step = (cards[1] as HTMLElement).offsetLeft - (cards[0] as HTMLElement).offsetLeft;
      // The last one cannot reach the left edge, so the end of the row counts as it.
      const atEnd = el.scrollLeft >= el.scrollWidth - el.clientWidth - 2;
      setChosen(atEnd ? cards.length - 1 : Math.max(0, Math.min(cards.length - 1, Math.round(el.scrollLeft / step))));
    };
    const onScroll = () => {
      frame ||= requestAnimationFrame(read);
    };
    el.addEventListener("scroll", onScroll, { passive: true });
    // A window made wider or narrower shows them the other way, and that starts again from its own beginning.
    const forget = () => setChosen(null);
    const query = window.matchMedia(SIDE_BY_SIDE);
    query.addEventListener("change", forget);
    return () => {
      el.removeEventListener("scroll", onScroll);
      query.removeEventListener("change", forget);
      cancelAnimationFrame(frame);
    };
  }, []);

  const forgetPointer = () => {
    window.clearTimeout(resting.current);
    waiting.current = -1;
  };

  const show = (i: number) => {
    forgetPointer();
    const el = list.current;
    if (el && swiped()) {
      const left = (el.children[i] as HTMLElement).offsetLeft - (el.children[0] as HTMLElement).offsetLeft;
      el.scrollTo({ left, behavior: prefersReducedMotion() ? "auto" : "smooth" });
    } else setChosen(i);
  };

  /**
   * A mouse on a photograph opens it after a short rest. Only a pointer that has itself moved counts: when a photograph opens,
   * the others slide along under a pointer that is lying still, and so does the whole page when it is scrolled, and the browser
   * reports both as the pointer coming onto something new.
   */
  const onPointerMove = (event: PointerEvent<HTMLOListElement>) => {
    const [x, y] = pointer.current;
    pointer.current = [event.clientX, event.clientY];
    if (event.pointerType !== "mouse" || (event.clientX === x && event.clientY === y) || swiped()) return;
    const li = (event.target as Element).closest("li");
    const i = li ? Array.prototype.indexOf.call(event.currentTarget.children, li) : -1;
    if (i < 0 || i === open) return forgetPointer();
    if (i === waiting.current) return;
    forgetPointer();
    waiting.current = i;
    resting.current = window.setTimeout(() => {
      waiting.current = -1;
      setChosen(i);
    }, REST);
  };

  /** Left and right walk along the photographs, and each opens as it takes the keyboard. */
  const onKeyDown = (event: KeyboardEvent<HTMLOListElement>) => {
    const buttons = Array.from(event.currentTarget.querySelectorAll("button"));
    const at = buttons.indexOf(event.target as HTMLButtonElement);
    const to = { ArrowRight: at + 1, ArrowLeft: at - 1, Home: 0, End: buttons.length - 1 }[event.key];
    if (at < 0 || to === undefined || !buttons[to]) return;
    event.preventDefault();
    buttons[to].focus();
  };

  const day = diary[open].day;

  return (
    <Reveal className="sp-diary-set">
      <div className="sp-days" aria-hidden="true" style={{ "--day": day, "--days": JOB.days } as CSSProperties}>
        <span className="sp-days-now">
          <span className="sp-days-tag">Day {day}</span>
        </span>
        <span className="sp-days-row" style={{ gridTemplateColumns: `repeat(${JOB.days}, minmax(0, 1fr))` }}>
          {WORKING.map((d) => (
            <span key={d} style={{ gridColumn: d }} data-shown={SHOWN.has(d) || undefined} data-on={d === day || undefined} />
          ))}
        </span>
      </div>

      <ol className="sp-diary" ref={list} onKeyDown={onKeyDown} onPointerMove={onPointerMove} onPointerLeave={forgetPointer}>
        {diary.map((entry, i) => {
          const date = began ? addDays(began, entry.day - 1) : null;
          return (
            <li key={entry.day} data-on={i === open || undefined} style={{ "--i": i, "--at": entry.at } as CSSProperties}>
              <button
                type="button"
                aria-current={i === open ? "true" : undefined}
                aria-describedby={`sp-day-${entry.day}`}
                onClick={() => show(i)}
                onFocus={() => show(i)}
              >
                <Photo src={`${IMG}/${entry.photo}.webp`} alt={entry.alt} width={640} height={480} />
              </button>
              <div className="sp-diary-note" id={`sp-day-${entry.day}`}>
                <p className="sp-diary-when">
                  <span>Day {entry.day}</span>
                  {/* Weekends count, so day 1 is the Monday the job began and day 8 the Monday after. */}
                  <time dateTime={date ? date.toISOString().slice(0, 10) : undefined}>{date ? sayDate(date, false) : ""}</time>
                </p>
                <p className="sp-diary-text">{entry.text}</p>
              </div>
            </li>
          );
        })}
      </ol>
    </Reveal>
  );
}
