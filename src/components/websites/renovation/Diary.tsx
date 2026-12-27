"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type CSSProperties,
  type KeyboardEvent,
  type MouseEvent,
  type PointerEvent,
} from "react";
import { prefersReducedMotion, Reveal, useNow } from "@/components/websites/motion";
import { Photo, Roll } from "@/components/websites/parts";
import { addDays, klToday, lastHandover, sayDate } from "./dates";
import { diary, IMG, JOB } from "./data";
import { isSideBySide, SIDE_BY_SIDE, wantsLessMotion, watchMotion, watchWidth } from "./media";
import { useRest } from "./rest";

/** Every working day of the job, numbered with the weekends counted: 1 to 5, then 8 to 12, and so on to 54. A photograph went out on each. */
const WORKING = Array.from({ length: JOB.weeks * 5 }, (_, i) => Math.floor(i / 5) * 7 + (i % 5) + 1);
const SHOWN = new Set(diary.map((entry) => entry.day));

/** The photograph that stands open where the weeks do not run by themselves: the tiler's hands, with strips of the others on both sides of it. */
const AT_REST = 3;

/** While the weeks run: how long each photograph is held once the flag has reached its day. */
const HOLD = 900;

/** The photograph whose day is nearest to a day of the job. */
const nearest = (day: number) => diary.reduce((best, entry, i) => (Math.abs(entry.day - day) < Math.abs(diary[best].day - day) ? i : best), 0);

/**
 * The site diary of the kitchen on the sheet: six of the photographs its owner was sent, and the two lines that came with each.
 * Where there is room they stand side by side as strips, and the one you point at opens; on a phone they are a row to swipe through.
 * Over them are the eight weeks to scale, with a flag on the day of the photograph that is open: the marks behind the flag are
 * the photographs sent by then, and pointing along the row opens the nearest of the six.
 * The first time the strips are in view the weeks run by themselves, from the first photograph to the last, and the button
 * beside the heading runs them again.
 * The dates are real ones, counted back from the Friday just gone as if that had been handover day.
 */
export function Diary({ title }: { title: string }) {
  const now = useNow(60000);
  const began = now ? addDays(lastHandover(klToday(now)), 1 - JOB.days) : null;
  const sideBySide = useSyncExternalStore(watchWidth, isSideBySide, () => true);
  const lessMotion = useSyncExternalStore(watchMotion, wantsLessMotion, () => false);
  const [chosen, setChosen] = useState<number | null>(null);
  const [running, setRunning] = useState(false);
  // Nobody has chosen yet: the weeks are about to run from the first photograph, and a row to swipe through starts at it too.
  // With less motion nothing runs, and side by side the one at rest is open.
  const open = chosen ?? (sideBySide && lessMotion ? AT_REST : 0);
  const day = diary[open].day;
  // The day the flag last stood on: how long it takes to get here, and when each mark on the way is reached.
  const [flag, setFlag] = useState({ day, from: day });
  if (flag.day !== day) setFlag({ day, from: flag.day });
  const far = Math.abs(day - flag.from);
  const travel = running ? Math.min(950, Math.max(480, far * 42)) : Math.min(620, Math.max(320, far * 14));

  const list = useRef<HTMLOListElement>(null);
  const days = useRef<HTMLDivElement>(null);
  /** The weeks start by themselves once. */
  const begun = useRef(false);
  /** When someone last took hold of the photographs or the row of days themselves. */
  const touched = useRef(0);

  /** True where the photographs are wider than their row, which is how a phone shows them. */
  const swiped = () => {
    const el = list.current;
    return !!el && el.scrollWidth > el.clientWidth + 1;
  };

  /** Opens a photograph: side by side it takes the width, and in a row to swipe through it is brought to the left edge. */
  const go = useCallback((i: number) => {
    const el = list.current;
    if (el && el.scrollWidth > el.clientWidth + 1) {
      const left = (el.children[i] as HTMLElement).offsetLeft - (el.children[0] as HTMLElement).offsetLeft;
      el.scrollTo({ left, behavior: prefersReducedMotion() ? "auto" : "smooth" });
    } else setChosen(i);
  }, []);

  // Swiped through, the open photograph is whichever has come to the left edge, and the flag moves with the row.
  useEffect(() => {
    const el = list.current;
    if (!el) return;
    let frame = 0;
    let settle = 0;
    const read = () => {
      frame = 0;
      const cards = el.children;
      if (cards.length < 2 || el.scrollWidth <= el.clientWidth + 1) return;
      const step = (cards[1] as HTMLElement).offsetLeft - (cards[0] as HTMLElement).offsetLeft;
      const last = cards.length - 1;
      const end = el.scrollWidth - el.clientWidth;
      // How far along the row, in photographs. The last one cannot reach the left edge, so the end of the row counts as it.
      const before = Math.min(end, (last - 1) * step);
      const into = el.scrollLeft <= before || end <= before ? el.scrollLeft / step : last - 1 + (el.scrollLeft - before) / (end - before);
      const at = Math.max(0, Math.min(last, into));
      setChosen(el.scrollLeft >= end - 2 ? last : Math.round(at));
      const row = days.current;
      if (!row) return;
      const i = Math.min(last - 1, Math.floor(at));
      row.style.setProperty("--live", (diary[i].day + (diary[i + 1].day - diary[i].day) * (at - i)).toFixed(2));
      row.setAttribute("data-live", "");
      window.clearTimeout(settle);
      settle = window.setTimeout(() => {
        row.style.removeProperty("--live");
        row.removeAttribute("data-live");
      }, 160);
    };
    const onScroll = () => {
      frame ||= requestAnimationFrame(read);
    };
    el.addEventListener("scroll", onScroll, { passive: true });
    // A window made wider or narrower shows them the other way, and that starts again from its own beginning.
    const forget = () => {
      setRunning(false);
      setChosen(null);
    };
    const query = window.matchMedia(SIDE_BY_SIDE);
    query.addEventListener("change", forget);
    return () => {
      el.removeEventListener("scroll", onScroll);
      query.removeEventListener("change", forget);
      cancelAnimationFrame(frame);
      window.clearTimeout(settle);
    };
  }, []);

  // The weeks run by themselves the first time the strips are properly in view, once they have opened: from the first
  // photograph, whichever a passing pointer may have opened while only their tops showed. Not if someone has taken hold
  // of them since they came into view, or has the keyboard among them. A row to swipe through waits to be asked.
  const willRun = sideBySide && !lessMotion;
  useEffect(() => {
    const el = list.current;
    if (!el || !willRun || begun.current) return;
    let wait = 0;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (begun.current || entry.intersectionRatio < 0.6) return;
        begun.current = true;
        io.disconnect();
        const seen = performance.now();
        wait = window.setTimeout(() => {
          if (touched.current > seen || el.contains(document.activeElement)) return;
          go(0);
          setRunning(true);
        }, 1100);
      },
      { threshold: 0.6 },
    );
    io.observe(el);
    return () => {
      io.disconnect();
      window.clearTimeout(wait);
    };
  }, [willRun, go]);

  // Running: the next photograph, once the flag has reached this one's day and it has been looked at. After the last, it stops.
  useEffect(() => {
    if (!running) return;
    const next = open + 1;
    const id = window.setTimeout(() => (next < diary.length ? go(next) : setRunning(false)), next < diary.length ? travel + HOLD : travel);
    return () => window.clearTimeout(id);
  }, [running, open, travel, go]);

  // And it stops if the strips are scrolled off the screen.
  useEffect(() => {
    const el = list.current;
    if (!el || !running) return;
    const io = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) setRunning(false);
    });
    io.observe(el);
    return () => io.disconnect();
  }, [running]);

  /** A hand on the photographs or the row takes over from the run. */
  const takeOver = () => {
    touched.current = performance.now();
    setRunning(false);
  };

  // A mouse on a photograph, or along the row of days, opens what it points at after a short rest.
  const rest = useRest((i) => {
    takeOver();
    setChosen(i);
  });
  const along = useRest((i) => {
    takeOver();
    go(i);
  });
  const forgetPointer = () => {
    rest.forget();
    along.forget();
  };

  /** Someone chooses a photograph. */
  const show = (i: number) => {
    forgetPointer();
    takeOver();
    go(i);
  };

  const run = () => {
    forgetPointer();
    takeOver();
    if (running) return;
    begun.current = true;
    go(0);
    setRunning(true);
  };

  const onPointerMove = (event: PointerEvent<HTMLOListElement>) => {
    if (swiped()) return;
    const li = (event.target as Element).closest("li");
    const i = li ? Array.prototype.indexOf.call(event.currentTarget.children, li) : -1;
    if (rest.move(event, i === open ? -1 : i)) takeOver();
  };

  /** The photograph nearest to where the pointer is along the eight weeks. */
  const pointedAt = (event: { clientX: number; currentTarget: HTMLElement }) => {
    const box = event.currentTarget.getBoundingClientRect();
    return nearest(((event.clientX - box.left) / box.width) * JOB.days + 0.5);
  };
  const onDaysMove = (event: PointerEvent<HTMLDivElement>) => {
    const i = pointedAt(event);
    if (along.move(event, i === open ? -1 : i)) takeOver();
  };
  const onDaysClick = (event: MouseEvent<HTMLDivElement>) => show(pointedAt(event));

  /** Left and right walk along the photographs, and each opens as it takes the keyboard. */
  const onKeyDown = (event: KeyboardEvent<HTMLOListElement>) => {
    const buttons = Array.from(event.currentTarget.querySelectorAll("button"));
    const at = buttons.indexOf(event.target as HTMLButtonElement);
    const to = { ArrowRight: at + 1, ArrowLeft: at - 1, Home: 0, End: buttons.length - 1 }[event.key];
    if (at < 0 || to === undefined || !buttons[to]) return;
    event.preventDefault();
    buttons[to].focus();
  };

  /**
   * When the flag, on its way here, reaches a mark: only the marks between where it was and where it is going change.
   * It holds back the mark's colour and not its standing up under a mouse, which the stylesheet lists second.
   */
  const reached = (d: number) => {
    if (far === 0 || d <= Math.min(day, flag.from) || d > Math.max(day, flag.from)) return undefined;
    return `${Math.round((Math.abs(d - flag.from) / far) * travel * (running ? 0.82 : 0.5))}ms, 0s`;
  };

  return (
    <Reveal className="sp-diary-set">
      <div className="sp-log-head">
        <h3>{title}</h3>
        <button type="button" className="sp-run" aria-label={running ? "Pause" : "Play the eight weeks"} data-on={running || undefined} onClick={run}>
          <svg viewBox="0 0 16 16" aria-hidden="true">
            <path className="sp-run-go" d="M4.6 2.9v10.2L13.2 8z" />
            <path className="sp-run-wait" d="M4 3h2.9v10H4zM9.1 3H12v10H9.1z" />
          </svg>
        </button>
      </div>

      <div
        className="sp-days"
        ref={days}
        aria-hidden="true"
        data-run={running || undefined}
        style={{ "--day": day, "--days": JOB.days, "--go": `${travel}ms` } as CSSProperties}
        onPointerMove={onDaysMove}
        onPointerLeave={along.forget}
        onClick={onDaysClick}
      >
        <span className="sp-days-now">
          <span className="sp-days-tag">
            Day <Roll value={String(day)} />
          </span>
        </span>
        <span className="sp-days-row" style={{ gridTemplateColumns: `repeat(${JOB.days}, minmax(0, 1fr))` }}>
          {WORKING.map((d) => (
            <span
              key={d}
              style={{ gridColumn: d, transitionDelay: reached(d) }}
              data-sent={d <= day || undefined}
              data-shown={SHOWN.has(d) || undefined}
              data-on={d === day || undefined}
            />
          ))}
        </span>
      </div>

      <ol
        className="sp-diary"
        ref={list}
        data-run={running || undefined}
        onKeyDown={onKeyDown}
        onPointerDown={takeOver}
        onPointerMove={onPointerMove}
        onPointerLeave={rest.forget}
      >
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
