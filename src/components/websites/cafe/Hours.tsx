"use client";

import { malaysiaTime, useNow } from "@/components/websites/motion";

/** Open 7 am to 6 pm, closed on Tuesdays. Times are Ipoh's, wherever the visitor is. */
const OPENS = 7;
const CLOSES = 18;
const CLOSED_DAY = 2;
const DAYS = ["Ahad", "Isnin", "Selasa", "Rabu", "Khamis", "Jumaat", "Sabtu"];
const DAYS_EN = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

function status(now: Date | null) {
  if (!now) return null;
  const t = malaysiaTime(now);
  const open = t.weekday !== CLOSED_DAY && t.hour >= OPENS && t.hour < CLOSES;
  if (open) return { open, text: "Open now, until 6 pm", weekday: t.weekday };
  const laterToday = t.weekday !== CLOSED_DAY && t.hour < OPENS;
  const tomorrowClosed = (t.weekday + 1) % 7 === CLOSED_DAY;
  const text = laterToday ? "Closed, opens 7 am" : tomorrowClosed ? "Closed, opens Wednesday 7 am" : "Closed, opens 7 am tomorrow";
  return { open, text, weekday: t.weekday };
}

/** The pill in the top bar. Says the opening hours until the clock is known, so it never shows a guess. */
export function OpenNow() {
  const s = status(useNow(30_000));
  return (
    <p className="kp-open-now" data-open={s ? s.open : undefined}>
      <span className="kp-open-dot" aria-hidden="true" />
      {s ? s.text : "7 am to 6 pm, closed Tuesdays"}
    </p>
  );
}

export function HoursTable() {
  const s = status(useNow(30_000));
  // Start the week on Monday, the way it is written on the shop door.
  const order = [1, 2, 3, 4, 5, 6, 0];
  return (
    <table className="kp-hours">
      <caption className="sx-sr">Opening hours</caption>
      <tbody>
        {order.map((day) => (
          <tr key={day} data-today={s?.weekday === day || undefined} data-shut={day === CLOSED_DAY || undefined}>
            <th scope="row">
              {DAYS[day]}
              <span className="sx-sr"> ({DAYS_EN[day]})</span>
            </th>
            <td>{day === CLOSED_DAY ? "Tutup (closed)" : "7:00 am – 6:00 pm"}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
