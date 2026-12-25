"use client";

import { useEffect } from "react";
import { malaysiaTime, prefersReducedMotion, useNow } from "@/components/websites/motion";
import { ASK_LEVEL, BEDS, CLASS_MINUTES, DAY_NAMES, LEVELS, TEACHERS, WEEK, clock, takenFor } from "./data";

/** The parts of the page that read the clock on the studio wall: Kuala Lumpur's time, wherever the visitor is. */

const stamp = (at: number) => {
  const c = clock(at);
  return `${c.time} ${c.half}`;
};

/** One line under the name: the class on the machines now, or the next one and how many reformers it has left. */
export function NextClass() {
  const now = useNow(30_000);
  // Until the clock is known, say something that is always true.
  if (!now) return <p className="ln-next">First class at 6:45 on weekday mornings.</p>;

  const wall = malaysiaTime(now);
  const minutes = wall.hour * 60 + wall.minute;
  const today = WEEK[wall.weekday];
  const live = today.findIndex((slot) => minutes >= slot.at && minutes < slot.at + CLASS_MINUTES);
  if (live >= 0) {
    const slot = today[live];
    return (
      <p className="ln-next" data-live="">
        On the machines now: {LEVELS[slot.level].name} with {TEACHERS[slot.teacher].short}, until {stamp(slot.at + CLASS_MINUTES)}.
      </p>
    );
  }
  const later = today.findIndex((slot) => slot.at > minutes);
  if (later >= 0) {
    const slot = today[later];
    const free = BEDS.length - takenFor(wall.weekday, later).length;
    return (
      <p className="ln-next">
        Next class: {LEVELS[slot.level].name} with {TEACHERS[slot.teacher].short} at {stamp(slot.at)}, {free === 0 ? "full" : `${free} free`}.
      </p>
    );
  }
  const tomorrow = (wall.weekday + 1) % 7;
  const slot = WEEK[tomorrow][0];
  return (
    <p className="ln-next">
      Next class: {LEVELS[slot.level].name} with {TEACHERS[slot.teacher].short}, tomorrow at {stamp(slot.at)}.
    </p>
  );
}

/** The desk opens a quarter of an hour before the first class and closes ten minutes after the last. */
export function Hours() {
  const now = useNow(60_000);
  const today = now ? malaysiaTime(now).weekday : null;
  // Monday first, the way it is printed on the door.
  const order = [1, 2, 3, 4, 5, 6, 0];
  return (
    <table className="ln-hours">
      <caption className="sx-sr">When the studio is open</caption>
      <tbody>
        {order.map((weekday) => {
          const slots = WEEK[weekday];
          return (
            <tr key={weekday} data-today={today === weekday || undefined}>
              <th scope="row">{DAY_NAMES[weekday]}</th>
              <td>
                {stamp(slots[0].at - 15)} to {stamp(slots[slots.length - 1].at + CLASS_MINUTES + 10)}
              </td>
            </tr>
          );
        })}
      </tbody>
    </table>
  );
}

/** Makes the page's own #links glide to their section instead of jumping. One that asks for a level sets the timetable to it. */
export function Anchors() {
  useEffect(() => {
    const onClick = (event: MouseEvent) => {
      const link = (event.target as Element | null)?.closest<HTMLAnchorElement>('a[href^="#"]');
      if (!link || link.hasAttribute("data-demo") || event.metaKey || event.ctrlKey) return;
      const target = document.getElementById(link.hash.slice(1));
      if (!target) return;
      event.preventDefault();
      if (link.dataset.level) window.dispatchEvent(new CustomEvent(ASK_LEVEL, { detail: link.dataset.level }));
      target.scrollIntoView({ behavior: prefersReducedMotion() ? "auto" : "smooth", block: "start" });
      target.focus({ preventScroll: true });
    };
    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, []);
  return null;
}
