"use client";

import { useEffect, useRef, useState, type CSSProperties, type PointerEvent as ReactPointerEvent } from "react";
import { prefersReducedMotion, useScrollProgress } from "@/components/websites/motion";
import { Photo, Roll } from "@/components/websites/parts";
import { IMG, JOB, money, sizes, stages, trades } from "./data";
import { createFollower } from "./follower";

/**
 * One kitchen, eight weeks. The sheet opens with the whole job on show: the five photographs side by side as strips of
 * one picture, oldest at the left, and every bar of the programme filled in. Scrolling winds it back to the first day
 * and then runs it, each photograph drawn across the one before it as its part of the job goes by.
 *
 * The scroll position is the only clock. Dragging along the chart, pulling the next photograph across the last one and
 * choosing a point on the axis all move the page itself, so there is never a second clock to disagree with the first.
 * The stylesheet draws everything from three numbers: --q (0 the whole job, 1 wound back), --s (the place among the
 * photographs, 0 to 4) and --t (the week, 0 to 8).
 */

const WEEKS = JOB.weeks;
const LAST = stages.length - 1;

/* How the scene's stretch of the page is spent, as shares of it. */
const WOUND = 0.09; // wound back to the first day
const START = 0.12; // the first day has been held for a moment, and the job begins
const END = 0.9; // handed over; the finished kitchen has the rest

/** The scroll given to each gap between two photographs. Evened out, or the first week would be over in a blink. */
const LEGS = [0.21, 0.25, 0.25, 0.29];
/** Of each gap, the share at either end in which the photograph holds still. The stylesheet has the same figure. */
const REST = 0.18;

const within = (value: number, low: number, high: number) => Math.max(low, Math.min(high, value));
const before = (leg: number) => LEGS.slice(0, leg).reduce((sum, share) => sum + share, 0);

/** The place among the photographs: 0 is the first, 1 the second, 1.5 halfway from the second to the third. */
function placeAt(progress: number) {
  let left = within((progress - START) / (END - START), 0, 1);
  for (let i = 0; i < LAST; i++) {
    if (left <= LEGS[i] || i === LAST - 1) return i + Math.min(1, left / LEGS[i]);
    left -= LEGS[i];
  }
  return LAST;
}
function progressAt(place: number) {
  const leg = Math.min(LAST - 1, Math.floor(place));
  return START + (before(leg) + (place - leg) * LEGS[leg]) * (END - START);
}
function weekOf(place: number) {
  const leg = Math.min(LAST - 1, Math.floor(place));
  return stages[leg].week + (place - leg) * (stages[leg + 1].week - stages[leg].week);
}
function placeOf(week: number) {
  const leg = Math.max(0, stages.findLastIndex((stage) => stage.week <= week));
  return leg >= LAST ? LAST : leg + (week - stages[leg].week) / (stages[leg + 1].week - stages[leg].week);
}

/** For a hand on the photograph, which only feels the part of each gap where something moves. */
const pulledTo = (place: number) => Math.floor(place) + within((place - Math.floor(place) - REST) / (1 - 2 * REST), 0, 1);
const placePulled = (pulled: number) => (Number.isInteger(pulled) ? pulled : Math.floor(pulled) + REST + (pulled - Math.floor(pulled)) * (1 - 2 * REST));

/** What the sheet says at a point in its stretch of the page. */
function momentAt(progress: number) {
  const wound = within(progress / WOUND, 0, 1);
  const place = placeAt(progress);
  const week = wound < 1 ? WEEKS * (1 - wound) : weekOf(place);
  return { wound, place, week };
}
function readingAt({ wound, place, week }: ReturnType<typeof momentAt>) {
  const day = Math.min(JOB.days, Math.round(week * 7));
  return {
    // Counted from the day, so the two never disagree; the last week ends on its Friday.
    week: week > WEEKS - 0.03 ? WEEKS : Math.floor(day / 7),
    day,
    paid: stages[Math.floor(placeOf(week) + 0.02)].paid,
    /** The photograph that fills most of the frame, or -1 while all five share it. */
    near: wound < 0.5 ? -1 : Math.round(place),
    handed: place > 3.97,
  };
}
type Reading = ReturnType<typeof readingAt>;

const WHOLE: Reading = { week: WEEKS, day: JOB.days, paid: 100, near: -1, handed: false };
const same = (a: Reading, b: Reading) => a.week === b.week && a.day === b.day && a.paid === b.paid && a.near === b.near && a.handed === b.handed;

type Pull = { x: number; from: number; pulled: number; moving: boolean; lastX: number; lastT: number; speed: number };

export function Job() {
  const scene = useRef<HTMLElement>(null);
  const clock = useRef<ReturnType<typeof createFollower> | null>(null);
  const place = useRef(0);
  const pull = useRef<Pull | null>(null);
  const [read, setRead] = useState(WHOLE);
  const [held, setHeld] = useState<"photo" | "chart" | null>(null);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const el = scene.current;
    if (!el) return;
    const follower = createFollower((progress) => {
      const now = momentAt(progress);
      place.current = now.place;
      el.style.setProperty("--q", now.wound.toFixed(4));
      el.style.setProperty("--s", now.place.toFixed(4));
      el.style.setProperty("--t", now.week.toFixed(3));
      const next = readingAt(now);
      setRead((was) => (same(was, next) ? was : next));
    });
    clock.current = follower;
    return () => follower.stop();
  }, []);
  useScrollProgress(scene, {
    range: "contain",
    cssVar: null,
    onProgress: (progress) => clock.current?.to(progress, prefersReducedMotion() ? "once" : "ease"),
  });

  // The strips slide in once all five photographs are ready to be shown, or after three seconds whatever has happened.
  useEffect(() => {
    const pictures = Array.from(scene.current?.querySelectorAll<HTMLImageElement>(".sp-layer img") ?? []);
    let gone = false;
    const show = () => {
      if (!gone) setOpen(true);
    };
    const latest = setTimeout(show, 3000);
    Promise.allSettled(pictures.map((picture) => picture.decode())).then(show);
    return () => {
      gone = true;
      clearTimeout(latest);
    };
  }, []);

  /** Moves the page to a point in the scene. */
  const goTo = (progress: number, glide: boolean) => {
    const el = scene.current;
    if (!el) return;
    const top = el.getBoundingClientRect().top + window.scrollY;
    window.scrollTo({ top: top + progress * (el.offsetHeight - window.innerHeight), behavior: glide && !prefersReducedMotion() ? "smooth" : "instant" });
  };
  const hold = (what: "photo" | "chart" | null) => {
    clock.current?.hold(what !== null);
    setHeld(what);
  };

  /* The chart: the job goes to wherever the pointer is. */
  const toPointer = (event: ReactPointerEvent<HTMLDivElement>) => {
    const box = event.currentTarget.getBoundingClientRect();
    goTo(progressAt(placeOf(within((event.clientX - box.left) / box.width, 0, 1) * WEEKS)), false);
  };

  /* The photograph: the next one is pulled in from the right and stays under the finger; let go, it finishes or goes back. */
  const onPull = (event: ReactPointerEvent<HTMLDivElement>) => {
    const p = pull.current;
    if (!p) return;
    const dx = event.clientX - p.x;
    if (!p.moving) {
      if (Math.abs(dx) < 6) return;
      p.moving = true;
      p.x = event.clientX;
      event.currentTarget.setPointerCapture(event.pointerId);
      hold("photo");
      return;
    }
    const dt = Math.max(1, event.timeStamp - p.lastT);
    p.speed += ((event.clientX - p.lastX) / dt - p.speed) * 0.4;
    p.lastX = event.clientX;
    p.lastT = event.timeStamp;
    p.pulled = within(p.from - dx / event.currentTarget.clientWidth, 0, LAST);
    goTo(progressAt(placePulled(p.pulled)), false);
  };
  const onLetGo = (event: ReactPointerEvent<HTMLDivElement>) => {
    const p = pull.current;
    pull.current = null;
    if (!p?.moving) return;
    hold(null);
    const flung = event.type === "pointerup" && event.timeStamp - p.lastT < 60 && Math.abs(p.speed) > 0.35;
    const to = flung ? (p.speed < 0 ? Math.ceil(p.pulled) : Math.floor(p.pulled)) : Math.round(p.pulled);
    goTo(progressAt(within(to, 0, LAST)), true);
  };

  return (
    <section
      ref={scene}
      id="job"
      className="sp-job"
      aria-labelledby="sp-job-title"
      data-open={open || undefined}
      data-handed={read.handed || undefined}
      data-held={held ?? undefined}
      data-run={read.near > 0 || undefined}
      style={{ "--q": 0, "--s": 0, "--t": WEEKS, "--weeks": WEEKS } as CSSProperties}
    >
      <div className="sp-sheet">
        <div
          className="sp-shot"
          onPointerDown={(event) => {
            if (event.button > 0) return;
            const pulled = pulledTo(place.current);
            pull.current = { x: event.clientX, from: pulled, pulled, moving: false, lastX: event.clientX, lastT: event.timeStamp, speed: 0 };
          }}
          onPointerMove={onPull}
          onPointerUp={onLetGo}
          onPointerCancel={onLetGo}
        >
          <div className="sp-shot-frame">
            {stages.map((stage, i) => (
              <div key={stage.id} className="sp-layer" style={{ "--i": i, "--from": stage.from } as CSSProperties}>
                <Photo
                  src={`${IMG}/kitchen-${stage.id}.webp`}
                  alt={
                    read.near === i
                      ? stage.alt
                      : read.near === -1 && i === 0
                        ? "One kitchen in five upright strips, oldest at the left: cream tiles, bare brick, grey render with new pipes, plywood carcasses, and the finished kitchen with oak doors and the lights on"
                        : ""
                  }
                  width={1536}
                  height={1024}
                  eager
                />
              </div>
            ))}
            {/* The edge of each photograph as it comes across. */}
            {stages.slice(1).map((stage, i) => (
              <span key={stage.id} className="sp-cut" style={{ "--i": i + 1, "--from": stage.from } as CSSProperties} aria-hidden="true" />
            ))}

            <svg className="sp-dims" viewBox="0 0 1536 1024" fill="none" aria-hidden="true">
              {sizes.map(({ id, from, to }, i) => (
                <g key={id} style={{ "--i": i } as CSSProperties}>
                  <path pathLength={1} d={`M${from}L${to}`} />
                  {/* The slanted ticks a draughtsman puts at each end of a dimension. */}
                  {[from, to].map(([x, y]) => (
                    <path key={`${x}-${y}`} className="sp-tick" pathLength={1} d={`M${x - 11} ${y + 11}L${x + 11} ${y - 11}`} />
                  ))}
                </g>
              ))}
            </svg>
            <ul className="sp-dim-figures" aria-label="As-built sizes, in millimetres">
              {sizes.map(({ id, mm, from, to }, i) => (
                <li key={id} style={{ "--i": i, left: `${((from[0] + to[0]) / 2 / 1536) * 100}%`, top: `${((from[1] + to[1]) / 2 / 1024) * 100}%` } as CSSProperties}>
                  {mm}
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="sp-read">
          <p className="sp-read-week">
            <span>Week</span>
            <Roll value={String(read.week)} />
          </p>
          {/* Every wording lies in the one place, so the sheet does not shift as they change. */}
          <div className="sp-says">
            <div className="sp-say" data-on={read.near === -1 || undefined}>
              <h2 id="sp-job-title">Eight weeks, start to finish</h2>
              <p>One kitchen in Seksyen 17, from one spot, at five points in the job. Scroll to wind it back and run it.</p>
            </div>
            {stages.map((stage, i) => (
              <div key={stage.id} className="sp-say" data-on={read.near === i || undefined}>
                <h3>{stage.name}</h3>
                <p>{stage.note}</p>
              </div>
            ))}
          </div>
          <dl className="sp-facts">
            <div>
              <dt>Day</dt>
              <dd>
                <Roll value={String(read.day)} /> of {JOB.days}
              </dd>
            </div>
            <div>
              <dt>Paid so far</dt>
              <dd>
                <Roll value={String(read.paid)} />%
                <span>
                  RM <Roll value={money((JOB.sum * read.paid) / 100)} />
                </span>
              </dd>
            </div>
            <div>
              <dt>Running late</dt>
              <dd>0 days</dd>
            </div>
          </dl>
          {/* The title block of the drawing: which job this is, and what was agreed. */}
          <p className="sp-block">
            <span>{JOB.name}</span>
            <span>
              {JOB.area}, RM {money(JOB.sum)} fixed
            </span>
          </p>
        </div>

        <div className="sp-gantt">
          <ul className="sx-sr">
            {trades.map((trade) => (
              <li key={trade.name}>
                {trade.name}: week {trade.from} to week {trade.to}
              </li>
            ))}
          </ul>
          <div className="sp-lanes" aria-hidden="true">
            {trades.map((trade) => (
              <div key={trade.name} className="sp-lane" data-name={trade.side} style={{ "--a": trade.from, "--b": trade.to } as CSSProperties}>
                <span className="sp-bar-plan">
                  <span className="sp-bar-done" />
                </span>
                <span className="sp-lane-name">{trade.name}</span>
              </div>
            ))}
          </div>
          {/* Lies over the bars: the week lines, today's line, and the surface that is dragged. */}
          <div
            className="sp-plot"
            aria-hidden="true"
            onPointerDown={(event) => {
              if (event.button > 0) return;
              event.currentTarget.setPointerCapture(event.pointerId);
              hold("chart");
              toPointer(event);
            }}
            onPointerMove={(event) => {
              if (event.currentTarget.hasPointerCapture(event.pointerId)) toPointer(event);
            }}
            onPointerUp={() => hold(null)}
            onPointerCancel={() => hold(null)}
          >
            {Array.from({ length: WEEKS + 1 }, (_, week) => (
              <span key={week} className="sp-week-line" style={{ "--w": week } as CSSProperties} />
            ))}
            <span className="sp-hint">Scroll, or drag here</span>
            <span className="sp-now">
              <span className="sp-now-tag">
                Day <Roll value={String(read.day)} />
              </span>
            </span>
          </div>
          <fieldset className="sp-axis">
            <legend className="sx-sr">Go to a point in the job</legend>
            {stages.map((stage, i) => (
              <label key={stage.id} className="sp-mark" style={{ "--w": stage.week } as CSSProperties} data-on={i === read.near || undefined}>
                <input
                  type="radio"
                  className="sx-sr"
                  name="sp-stage"
                  checked={i === read.near}
                  onChange={() => goTo(progressAt(i), true)}
                  onClick={() => goTo(progressAt(i), true)}
                />
                <span className="sp-mark-week">{stage.week}</span>
                <span className="sp-mark-name">{stage.short}</span>
              </label>
            ))}
          </fieldset>
        </div>
      </div>
    </section>
  );
}
