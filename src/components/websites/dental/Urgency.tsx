"use client";

import { createContext, use, useState, type ReactNode } from "react";
import { clock, clockParts, reading, span, WEEK } from "@/components/websites/dental/hours";
import { prefersReducedMotion, useNow } from "@/components/websites/motion";

/**
 * "Sakit sekarang?" (in pain right now?) is a switch in the bar. Turning it on marks the whole page as urgent: the
 * stylesheet swaps the words at the top of the page for today's walk-in times and turns the accent coral.
 * The page's root element lives here so that one piece of state can do that.
 */

const Urgent = createContext<{ urgent: boolean; setUrgent: (next: boolean) => void } | null>(null);

export const useUrgent = () => use(Urgent)?.urgent ?? false;

export function Clinic({ className, children }: { className: string; children: ReactNode }) {
  const [urgent, setUrgent] = useState(false);
  return (
    <Urgent value={{ urgent, setUrgent }}>
      <div className={className} data-urgent={urgent || undefined}>
        {children}
      </div>
    </Urgent>
  );
}

export function PainSwitch() {
  const state = use(Urgent);
  const urgent = state?.urgent ?? false;
  const toggle = () => {
    const next = !urgent;
    state?.setUrgent(next);
    // What changes is at the top of the page: bring it into view if the visitor is further down.
    if (next && window.scrollY > 120) window.scrollTo({ top: 0, behavior: prefersReducedMotion() ? "auto" : "smooth" });
  };
  return (
    <>
      <button type="button" className="gr-pain" aria-pressed={urgent} onClick={toggle}>
        <span>
          Sakit sekarang?<span className="sx-sr"> In pain right now?</span>
        </span>
        <span className="gr-pain-track" aria-hidden="true">
          <span className="gr-pain-knob" />
        </span>
      </button>
      <span className="sx-sr" role="status">
        {urgent ? "Showing today's walk-in times and what to do until you get here." : ""}
      </span>
    </>
  );
}

/** What stands in until the clock is known, the first instant, before anyone can reach the switch: a Monday at eight. */
const MONDAY = new Date("2026-01-05T08:00:00+08:00");

/** The next toothache slot, worked out on a clock in Subang Jaya, and the day's other slots on either side of it. */
export function WalkIn() {
  const now = useNow(20_000);
  const { day, next, wait, slots } = reading(now ?? MONDAY);
  const [figures, half] = clockParts(next);
  return (
    <>
      <p className="gr-next">
        <span className="gr-next-label">The next toothache slot is {day} at</span>{" "}
        <span className="gr-next-time">
          {figures}
          <span> {half}</span>
        </span>
      </p>
      <p className="gr-next-wait">{wait > 0 ? `In ${span(wait)}, no booking needed.` : "No booking needed."}</p>
      <div className="gr-slots">
        <p>
          Kept free<span> {day}</span>
        </p>
        <ol>
          {slots.map((slot) => (
            <li key={slot.at} data-state={slot.state}>
              {clock(slot.at)}
              {slot.state === "gone" && <span className="sx-sr"> (gone)</span>}
            </li>
          ))}
        </ol>
      </div>
    </>
  );
}

/** A line in the calm version of the top of the page: open or shut, by the same clock. */
export function OpenNow() {
  const now = useNow(20_000);
  const status = now ? reading(now).status : null;
  return (
    <p className="gr-open" data-open={status?.open || undefined}>
      {status ? status.text : "Open every day from 9 am"}
    </p>
  );
}

export function HoursTable() {
  const now = useNow(60_000);
  const today = now ? reading(now).weekday : -1;
  // Monday first, the way it is written on the door.
  const order = [1, 2, 3, 4, 5, 6, 0];
  return (
    <table className="gr-hours">
      <caption className="sx-sr">Opening hours</caption>
      <tbody>
        {order.map((day) => (
          <tr key={day} data-today={today === day || undefined}>
            <th scope="row">
              {WEEK[day].malay}
              <span className="sx-sr"> ({WEEK[day].english})</span>
            </th>
            <td>{WEEK[day].open.map(([from, to]) => `${clock(from)} to ${clock(to)}`).join(", ")}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
