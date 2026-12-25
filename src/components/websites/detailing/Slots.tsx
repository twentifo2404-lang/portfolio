"use client";

import type { CSSProperties } from "react";
import { useNow } from "@/components/websites/motion";

/**
 * The next few free slots. There is no diary behind a sample site, so these are made up from the calendar:
 * the studio opens Tuesday to Sunday, takes cars at four set times, and some of those are always "taken".
 * The same day always gives the same slots, so the list does not jump about when it refreshes.
 */

const DAYS = ["Ahad", "Isnin", "Selasa", "Rabu", "Khamis", "Jumaat", "Sabtu"];
const DAYS_EN = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const TIMES = [
  { hour: 9, label: "9:00 am" },
  { hour: 11.5, label: "11:30 am" },
  { hour: 14, label: "2:00 pm" },
  { hour: 16.5, label: "4:30 pm" },
];
const CLOSED = 1; // Monday
const DAY_MS = 86_400_000;
/** Malaysia keeps one time zone, eight hours ahead of UTC, all year. */
const MYT_MS = 8 * 3_600_000;

function nextSlots(now: Date) {
  // Shift the clock so the UTC fields read as Malaysian wall-clock time, wherever the visitor is.
  const local = new Date(now.getTime() + MYT_MS);
  const hourNow = local.getUTCHours() + local.getUTCMinutes() / 60;
  const slots: { key: string; day: string; dayEn: string; date: string; time: string; today: boolean }[] = [];

  for (let ahead = 0; ahead < 12 && slots.length < 5; ahead++) {
    const day = new Date(local.getTime() + ahead * DAY_MS);
    const weekday = day.getUTCDay();
    if (weekday === CLOSED) continue;
    TIMES.forEach((time, i) => {
      // Today, only offer times at least two hours away.
      if (ahead === 0 && time.hour < hourNow + 2) return;
      const taken = (day.getUTCDate() * 7 + day.getUTCMonth() * 31 + i * 13) % 5 >= 2;
      if (taken || slots.length >= 5) return;
      slots.push({
        key: `${day.getUTCMonth()}-${day.getUTCDate()}-${i}`,
        day: ahead === 0 ? "Hari ini" : ahead === 1 ? "Esok" : DAYS[weekday],
        dayEn: ahead === 0 ? "Today" : ahead === 1 ? "Tomorrow" : DAYS_EN[weekday],
        date: `${day.getUTCDate()} ${MONTHS[day.getUTCMonth()]}`,
        time: time.label,
        today: ahead === 0,
      });
    });
  }
  return slots;
}

export function Slots() {
  const now = useNow(60_000);
  const slots = now ? nextSlots(now) : null;

  if (!slots) {
    // What the server sends, and what shows without JavaScript.
    return <p className="kl-slots-wait">Slots open up every morning. Message us for this week&rsquo;s free times.</p>;
  }

  return (
    <ul className="kl-slots">
      {slots.map((slot, i) => (
        <li key={slot.key} style={{ "--i": i } as CSSProperties}>
          <button type="button" data-demo={`On a real site this holds ${slot.dayEn.toLowerCase()} at ${slot.time} for 15 minutes and opens WhatsApp to confirm it.`}>
            <span className="kl-slot-day">
              {slot.day}
              <span className="sx-sr"> ({slot.dayEn})</span>
            </span>
            <span className="kl-slot-when">
              {slot.date}, {slot.time}
            </span>
            <span className="kl-slot-free">Free</span>
          </button>
        </li>
      ))}
    </ul>
  );
}
