import { malaysiaTime } from "@/components/websites/motion";

/**
 * When Geraham is open, and the slots it keeps free each day for people who walk in with a toothache.
 * Everything is in minutes from midnight, on a clock in Subang Jaya.
 */

const at = (hour: number, minute = 0) => hour * 60 + minute;

type Day = { malay: string; english: string; open: [number, number][]; held: number[] };

const weekday: Day["open"] = [[at(9), at(21)]];
const heldWeekday = [at(9, 30), at(11, 30), at(15), at(17, 30), at(20)];

/** Sunday first, the way a Date counts. Friday shuts over the midday prayer. */
export const WEEK: Day[] = [
  { malay: "Ahad", english: "Sunday", open: [[at(9), at(13)]], held: [at(9, 30), at(11, 30)] },
  { malay: "Isnin", english: "Monday", open: weekday, held: heldWeekday },
  { malay: "Selasa", english: "Tuesday", open: weekday, held: heldWeekday },
  { malay: "Rabu", english: "Wednesday", open: weekday, held: heldWeekday },
  { malay: "Khamis", english: "Thursday", open: weekday, held: heldWeekday },
  { malay: "Jumaat", english: "Friday", open: [[at(9), at(12, 30)], [at(14, 45), at(21)]], held: heldWeekday },
  { malay: "Sabtu", english: "Saturday", open: [[at(9), at(18)]], held: [at(9, 30), at(11, 30), at(15), at(17)] },
];

/** The two halves of a time as it is said: "9:30" and "am", "3" and "pm". */
export function clockParts(minutes: number): [string, "am" | "pm"] {
  const hour = Math.floor(minutes / 60);
  const minute = minutes % 60;
  const twelve = hour % 12 === 0 ? 12 : hour % 12;
  return [`${twelve}${minute ? `:${String(minute).padStart(2, "0")}` : ""}`, hour < 12 ? "am" : "pm"];
}

/** "9:30 am", "3 pm". */
export const clock = (minutes: number) => clockParts(minutes).join(" ");

/** "48 min", "1 h 12 min", "2 h". */
export function span(minutes: number) {
  if (minutes < 60) return `${minutes} min`;
  const hours = Math.floor(minutes / 60);
  const rest = minutes % 60;
  return rest ? `${hours} h ${rest} min` : `${hours} h`;
}

export type Slot = { at: number; state: "gone" | "next" | "later" };

/** What the clinic's clock says at a given moment: whether the door is open, and which toothache slot is next. */
export function reading(now: Date) {
  const t = malaysiaTime(now);
  const minutes = t.hour * 60 + t.minute;
  const today = WEEK[t.weekday];
  const tomorrow = WEEK[(t.weekday + 1) % 7];

  const session = today.open.find(([from, to]) => minutes >= from && minutes < to);
  const later = today.open.find(([from]) => from > minutes);
  const status = session
    ? { open: true, text: `Open now, until ${clock(session[1])}` }
    : later
      ? { open: false, text: `Closed now, opens at ${clock(later[0])}` }
      : { open: false, text: `Closed now, opens at ${clock(tomorrow.open[0][0])} tomorrow` };

  // A slot still counts while there are ten minutes left to get to it. After the last one, tomorrow's are shown.
  const left = today.held.find((slot) => slot >= minutes + 10);
  const next = left ?? tomorrow.held[0];
  const slots: Slot[] = (left === undefined ? tomorrow : today).held.map((slot) => ({
    at: slot,
    state: slot === next ? "next" : slot < next ? "gone" : "later",
  }));

  return {
    weekday: t.weekday,
    status,
    day: left === undefined ? ("tomorrow" as const) : ("today" as const),
    next,
    wait: left === undefined ? 24 * 60 - minutes + next : next - minutes,
    slots,
  };
}
