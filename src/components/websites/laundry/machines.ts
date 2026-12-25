/**
 * The machines at a Pusing outlet, and what each one is doing at a given second.
 *
 * There are no real machines behind this sample, so each one runs a made-up timetable worked out from the
 * clock. Everyone who opens the page sees the same thing, and it keeps counting down while they watch.
 */

export type Machine = { id: string; kind: "washer" | "dryer"; kg: 14 | 22; wait: number; idle: number; offset: number };

// wait: seconds a finished load sits before its owner comes back. idle: seconds the machine then stays free.
export const MACHINES: Machine[] = [
  { id: "W1", kind: "washer", kg: 14, wait: 140, idle: 1500, offset: 200 },
  { id: "W2", kind: "washer", kg: 14, wait: 90, idle: 2300, offset: 1310 },
  { id: "W3", kind: "washer", kg: 14, wait: 200, idle: 900, offset: 2475 },
  { id: "W4", kind: "washer", kg: 14, wait: 120, idle: 2800, offset: 640 },
  { id: "W5", kind: "washer", kg: 14, wait: 180, idle: 1700, offset: 3120 },
  { id: "W6", kind: "washer", kg: 22, wait: 100, idle: 2100, offset: 1905 },
  { id: "W7", kind: "washer", kg: 22, wait: 220, idle: 3000, offset: 415 },
  { id: "W8", kind: "washer", kg: 22, wait: 150, idle: 1300, offset: 2760 },
  { id: "D1", kind: "dryer", kg: 14, wait: 110, idle: 1400, offset: 980 },
  { id: "D2", kind: "dryer", kg: 14, wait: 190, idle: 2000, offset: 2210 },
  { id: "D3", kind: "dryer", kg: 14, wait: 80, idle: 1100, offset: 330 },
  { id: "D4", kind: "dryer", kg: 14, wait: 160, idle: 2600, offset: 1640 },
  { id: "D5", kind: "dryer", kg: 22, wait: 130, idle: 1800, offset: 2890 },
  { id: "D6", kind: "dryer", kg: 22, wait: 210, idle: 2400, offset: 760 },
];

/** Length of a cycle in seconds: a wash is 30 minutes, a dryer round is 25. */
export const RUN = { washer: 30 * 60, dryer: 25 * 60 };

export const OUTLETS = [
  { name: "Seksyen 7", town: "Shah Alam", address: "12 Jalan Buih 7/2, Seksyen 7, 40000 Shah Alam", note: "Parking right in front." },
  { name: "Bangi", town: "Bandar Baru Bangi", address: "5 Jalan Sabun 3, Bandar Baru Bangi, 43650 Selangor", note: "Next to the 24-hour mamak." },
  { name: "Setapak", town: "Kuala Lumpur", address: "21 Jalan Kering 2, Setapak, 53300 Kuala Lumpur", note: "Five minutes on foot from the colleges." },
];

export type Status = { state: "run"; left: number; done: number } | { state: "done" } | { state: "free" };

export function statusOf(machine: Machine, seconds: number, outlet: number): Status {
  const run = RUN[machine.kind];
  const t = (seconds + machine.offset + outlet * 1373) % (run + machine.wait + machine.idle);
  if (t < run) return { state: "run", left: run - t, done: t / run };
  if (t < run + machine.wait) return { state: "done" };
  return { state: "free" };
}

export function freeAt(seconds: number, outlet: number) {
  return MACHINES.filter((m) => statusOf(m, seconds, outlet).state === "free").length;
}
