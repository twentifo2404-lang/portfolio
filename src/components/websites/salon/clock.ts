import { malaysiaTime } from "@/components/websites/motion";
import { HOURS } from "./data";

/** Everything the page says about time, worked out on the clock in Kuala Lumpur, wherever the visitor is. */

export const DAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

/** "3:30 pm", "11 am" on the hour, and "12 noon", which "12 pm" leaves people guessing at. */
export function clock(hour: number, minute = 0) {
  if (hour === 12 && !minute) return "12 noon";
  const h = hour % 12 === 0 ? 12 : hour % 12;
  return `${h}${minute ? `:${String(minute).padStart(2, "0")}` : ""} ${hour < 12 ? "am" : "pm"}`;
}

/** Whether the studio is open at this moment, and the next time that changes. */
export function openState(now: Date) {
  const t = malaysiaTime(now);
  const today = HOURS[t.weekday];
  if (today && t.hour >= today[0] && t.hour < today[1]) return { open: true, weekday: t.weekday, text: `Open until ${clock(today[1])}` };
  if (today && t.hour < today[0]) return { open: false, weekday: t.weekday, text: `Opens at ${clock(today[0])}` };
  for (let ahead = 1; ahead <= 7; ahead++) {
    const day = (t.weekday + ahead) % 7;
    const hours = HOURS[day];
    if (hours) return { open: false, weekday: t.weekday, text: `Opens ${ahead === 1 ? "tomorrow" : DAYS[day]}, ${clock(hours[0])}` };
  }
  return { open: false, weekday: t.weekday, text: "Closed" };
}

/** The first free half-hour in a stylist's week that is at least an hour from now. */
export function nextFree(now: Date, free: string[][]) {
  const t = malaysiaTime(now);
  const minutes = t.hour * 60 + t.minute;
  for (let ahead = 0; ahead <= 7; ahead++) {
    const day = (t.weekday + ahead) % 7;
    for (const slot of free[day]) {
      const [hour, minute] = slot.split(":").map(Number);
      if (ahead === 0 && hour * 60 + minute < minutes + 60) continue;
      const when = ahead === 0 ? "Today" : ahead === 1 ? "Tomorrow" : ahead === 7 ? `Next ${DAYS[day]}` : DAYS[day];
      return `${when}, ${clock(hour, minute)}`;
    }
  }
  return "Ask at the desk";
}

/** The date some days from now, in Kuala Lumpur: "9 Jan", or "Sat 9 Jan" with its weekday. */
export function dateIn(now: Date, days: number, weekday = false) {
  return new Intl.DateTimeFormat("en-GB", {
    timeZone: "Asia/Kuala_Lumpur",
    day: "numeric",
    month: "short",
    ...(weekday ? { weekday: "short" as const } : {}),
  })
    .format(new Date(now.getTime() + days * 86_400_000))
    .replace(",", "");
}
