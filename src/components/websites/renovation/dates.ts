/**
 * Dates for a contractor that promises one: when a job signed today would start, and when the keys come back.
 * Everything is worked out on the calendar in Kuala Lumpur and held as a plain UTC date, so adding days is arithmetic.
 */

const DAY = 86400000;

export function klToday(now: Date) {
  const parts = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Kuala_Lumpur", year: "numeric", month: "2-digit", day: "2-digit" }).formatToParts(now);
  const part = (type: string) => Number(parts.find((p) => p.type === type)?.value ?? 0);
  return new Date(Date.UTC(part("year"), part("month") - 1, part("day")));
}

export const addDays = (date: Date, days: number) => new Date(date.getTime() + days * DAY);

/** The public holidays that keep their date from year to year. No job starts or ends on one. */
const HOLIDAYS = ["01-01", "05-01", "08-31", "09-16", "12-25"];
const isHoliday = (date: Date) => HOLIDAYS.includes(date.toISOString().slice(5, 10));

/** Jobs start on a Monday: the next one that is at least four days off, which is how long materials take to arrive. */
export function nextStart(today: Date) {
  let ahead = (8 - today.getUTCDay()) % 7 || 7;
  while (ahead < 4 || isHoliday(addDays(today, ahead))) ahead += 7;
  return addDays(today, ahead);
}

/** Handover is the Friday of the last week, or the day before it if that Friday is a holiday. */
export function handoverDay(start: Date, weeks: number) {
  const friday = addDays(start, weeks * 7 - 3);
  return isHoliday(friday) ? addDays(friday, -1) : friday;
}

/** The last Friday, before today, on which keys could have been handed over. */
export function lastHandover(today: Date) {
  let friday = addDays(today, -((today.getUTCDay() + 2) % 7 || 7));
  while (isHoliday(friday)) friday = addDays(friday, -7);
  return friday;
}

export function sayDate(date: Date, long = true) {
  return new Intl.DateTimeFormat("en-GB", { timeZone: "UTC", weekday: long ? "long" : "short", day: "numeric", month: long ? "long" : "short" }).format(date);
}
