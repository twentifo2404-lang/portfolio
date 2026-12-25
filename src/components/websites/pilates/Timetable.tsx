"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import { malaysiaTime, prefersReducedMotion, useNow } from "@/components/websites/motion";
import { Photo } from "@/components/websites/parts";
import { ASK_LEVEL, BEDS, CLASS_MINUTES, DAY_NAMES, DAY_SHORT, IMG, LEVELS, LEVEL_ORDER, TEACHERS, WEEK, clock, takenFor, type Level } from "./data";
import { LevelMark } from "./marks";

/**
 * The week, with today first. Choosing a class lights up the floor beside it: a photograph of the studio from
 * above in which every reformer is a target. Days, levels, classes and reformers are all radio groups, so the
 * arrow keys move through each of them.
 */

const DATE = new Intl.DateTimeFormat("en-GB", { timeZone: "Asia/Kuala_Lumpur", day: "numeric" });
const DAY_MS = 86_400_000;
const FLOOR_ALT = "The studio floor from above: eight reformers in two columns of four, their footbars toward the walls";

type Pick = { weekday: number; index: number };

export function Timetable() {
  const now = useNow(20_000);
  const wall = now ? malaysiaTime(now) : null;
  const today = wall ? wall.weekday : null;
  const minutes = wall ? wall.hour * 60 + wall.minute : null;
  const [chosenDay, setChosenDay] = useState<number | null>(null);
  const [filter, setFilter] = useState<Level | "all">("all");
  const [picked, setPicked] = useState<Pick | null>(null);
  const panel = useRef<HTMLDivElement>(null);
  const byHand = useRef(false);

  useEffect(() => {
    const onAsk = (event: Event) => {
      const level = (event as CustomEvent<Level>).detail;
      if (LEVEL_ORDER.includes(level)) setFilter(level);
    };
    window.addEventListener(ASK_LEVEL, onAsk);
    return () => window.removeEventListener(ASK_LEVEL, onAsk);
  }, []);

  // Until the clock is known the week starts on Monday, as it is printed on the studio door.
  const first = today ?? 1;
  const days = Array.from({ length: 7 }, (_, i) => (first + i) % 7);
  // Today comes first. Once its last class has started, tomorrow is the useful day to open on.
  const over = minutes !== null && WEEK[first].every((slot) => minutes >= slot.at);
  const day = chosenDay ?? (over ? days[1] : first);
  const rows = WEEK[day].map((slot, index) => ({ slot, index })).filter(({ slot }) => filter === "all" || slot.level === filter);
  const active = picked && picked.weekday === day ? picked : null;

  const choose = (index: number) => {
    setPicked({ weekday: day, index });
    // A class chosen with a finger or the mouse brings the floor into view. One chosen from the keyboard does not,
    // because the arrow keys choose as they pass and the list would keep running away.
    const el = panel.current;
    if (!el || !byHand.current) return;
    const box = el.getBoundingClientRect();
    if (box.top > window.innerHeight * 0.62 || box.bottom < 120) el.scrollIntoView({ behavior: prefersReducedMotion() ? "auto" : "smooth", block: "start" });
  };

  return (
    <div className="ln-week">
      <div className="ln-week-list">
        <fieldset className="ln-days" style={{ "--n": days.length, "--at": days.indexOf(day) } as CSSProperties}>
          <legend className="sx-sr">Day</legend>
          {days.map((weekday, i) => (
            <label key={weekday} className="ln-day" data-on={weekday === day || undefined}>
              <input type="radio" className="sx-sr" name="ln-day" value={weekday} checked={weekday === day} onChange={() => setChosenDay(weekday)} />
              <span className="ln-day-name" aria-hidden="true">
                {today !== null && i === 0 ? "Today" : DAY_SHORT[weekday]}
              </span>
              <span className="ln-day-date" aria-hidden="true">
                {now ? DATE.format(new Date(now.getTime() + i * DAY_MS)) : "\u00a0"}
              </span>
              <span className="sx-sr">
                {today !== null && i === 0 ? "Today, " : ""}
                {DAY_NAMES[weekday]}
              </span>
            </label>
          ))}
          <span className="ln-days-carriage" aria-hidden="true" />
        </fieldset>

        <fieldset className="ln-filter">
          <legend className="sx-sr">Level</legend>
          <label className="ln-chip">
            <input type="radio" className="sx-sr" name="ln-level" value="all" checked={filter === "all"} onChange={() => setFilter("all")} />
            <span>Every level</span>
          </label>
          {LEVEL_ORDER.map((level) => (
            <label key={level} className="ln-chip">
              <input type="radio" className="sx-sr" name="ln-level" value={level} checked={filter === level} onChange={() => setFilter(level)} />
              <LevelMark level={level} />
            </label>
          ))}
        </fieldset>

        <fieldset className="ln-rows" onPointerDown={() => (byHand.current = true)} onKeyDown={() => (byHand.current = false)}>
          <legend className="sx-sr">
            Classes on {DAY_NAMES[day]}
            {filter === "all" ? "" : `, ${LEVELS[filter].name} only`}
          </legend>
          <ul key={`${day}-${filter}`}>
            {rows.map(({ slot, index }, i) => {
              const start = clock(slot.at);
              const end = clock(slot.at + CLASS_MINUTES);
              const left = BEDS.length - takenFor(day, index).length;
              const isToday = day === today && minutes !== null;
              const done = isToday && minutes >= slot.at + CLASS_MINUTES;
              const live = isToday && !done && minutes >= slot.at;
              const open = !done && !live && left > 0;
              const on = active?.index === index;
              return (
                <li key={index} style={{ "--i": i } as CSSProperties}>
                  <label className="ln-row" data-on={on || undefined} data-shut={!open || undefined} data-live={live || undefined}>
                    <input type="radio" className="sx-sr" name="ln-class" value={index} checked={on} disabled={!open} onChange={() => choose(index)} />
                    <span className="ln-row-time">
                      {start.time}
                      <span>{start.half}</span>
                    </span>
                    <span className="ln-row-what">
                      <LevelMark level={slot.level} gloss />
                    </span>
                    <span className="ln-row-who">{TEACHERS[slot.teacher].short}</span>
                    <span className="ln-row-left">
                      {live ? (
                        <>
                          On now <span>until {end.time}</span>
                        </>
                      ) : done ? (
                        "Finished"
                      ) : left === 0 ? (
                        "Full"
                      ) : (
                        `${left} free`
                      )}
                    </span>
                  </label>
                </li>
              );
            })}
            {rows.length === 0 && <li className="ln-rows-none">No {filter === "all" ? "" : `${LEVELS[filter].name} `}classes on {DAY_NAMES[day]}. Try another day.</li>}
          </ul>
        </fieldset>
        <p className="ln-week-note">Every class is fifty minutes on the reformer, for eight people at most. Cancel up to twelve hours before and the class goes back in your pack.</p>
      </div>

      <div ref={panel} id="reformer" tabIndex={-1} className="ln-pick">
        <h3 className="ln-h3">Pick your reformer.</h3>
        {active ? (
          <Floor key={`${active.weekday}-${active.index}`} pick={active} isToday={active.weekday === today} />
        ) : (
          <>
            <p className="ln-pick-class">Choose a class, and the free reformers for it show up here.</p>
            <div className="ln-floor">
              <Photo src={`${IMG}/floor.webp`} alt={FLOOR_ALT} width={1536} height={1024} />
            </div>
            <p className="ln-pick-line">Eight machines, numbered from the window. The instructor walks the aisle between them.</p>
          </>
        )}
      </div>
    </div>
  );
}

/**
 * The floor for one class. The same room was photographed empty and with a person on every machine, so a reformer that is
 * taken shows the piece of the second photograph with someone on it, and cannot be chosen.
 */
function Floor({ pick, isToday }: { pick: Pick; isToday: boolean }) {
  const [bed, setBed] = useState<number | null>(null);
  const slot = WEEK[pick.weekday][pick.index];
  const taken = takenFor(pick.weekday, pick.index);
  const level = LEVELS[slot.level];
  const teacher = TEACHERS[slot.teacher];
  const start = clock(slot.at);
  const when = `${isToday ? "today" : DAY_NAMES[pick.weekday]} at ${start.time} ${start.half}`;
  const chosen = BEDS.find((item) => item.n === bed);
  const free = BEDS.length - taken.length;

  return (
    <>
      <p className="ln-pick-class">
        {level.name} with {teacher.short}, {when}. {free} of {BEDS.length} free.
      </p>
      <div className="ln-floor" data-live="">
        <Photo src={`${IMG}/floor.webp`} alt={FLOOR_ALT} width={1536} height={1024} />
        <fieldset className="ln-beds">
          <legend className="sx-sr">Reformers for this class</legend>
          {BEDS.map((item) => {
            const gone = taken.includes(item.n);
            return (
              <label
                key={item.n}
                className="ln-bed"
                data-gone={gone || undefined}
                data-on={bed === item.n || undefined}
                data-side={item.n % 2 ? "left" : "right"}
                style={{ "--x": item.x, "--y": item.y, "--w": item.w, "--h": item.h, "--i": item.n } as CSSProperties}
              >
                <input type="radio" className="sx-sr" name="ln-bed" value={item.n} checked={bed === item.n} disabled={gone} onChange={() => setBed(item.n)} />
                {gone && <span className="ln-bed-body" aria-hidden="true" />}
                <span className="ln-bed-tag">
                  <span className="sx-sr">Reformer </span>
                  {item.n}
                  <span className="sx-sr">
                    , {item.where}
                    {gone ? ", taken" : ""}
                  </span>
                </span>
                {bed === item.n && (
                  <span className="ln-bed-note" aria-hidden="true">
                    Yours
                  </span>
                )}
              </label>
            );
          })}
        </fieldset>
      </div>
      <p className="ln-pick-line" aria-live="polite">
        {chosen ? `Reformer ${chosen.n}, ${chosen.where}. ${level.name} with ${teacher.short}, ${when}.` : "Choose a free reformer in the photograph."}
      </p>
      <button
        type="button"
        className="ln-btn"
        disabled={!chosen}
        data-demo={chosen ? `On a real site this books reformer ${chosen.n} for ${level.name} ${when}, and takes a class from your pack or a payment.` : undefined}
      >
        {chosen ? `Book reformer ${chosen.n}` : "Book a reformer"}
      </button>
    </>
  );
}
