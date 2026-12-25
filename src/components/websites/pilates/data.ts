/** Lentur's week, its people and its floor. Every part of the page reads from here. */

export const IMG = "/websites/pilates";

/* ───────── levels: the colour of the springs says how heavy the class is ───────── */

export type Tone = "yellow" | "blue" | "red";
export type Level = "asas" | "alir" | "kuat";

export const LEVELS: Record<Level, { name: string; english: string; tone: Tone; springs: string; note: string }> = {
  asas: { name: "Asas", english: "Foundations", tone: "yellow", springs: "Yellow springs, light", note: "Slow counts and the full set-up, every time. Start here, or come back to it." },
  alir: { name: "Alir", english: "Flow", tone: "blue", springs: "Blue springs, medium", note: "The whole body in fifty minutes, one movement running into the next." },
  kuat: { name: "Kuat", english: "Strong", tone: "red", springs: "Red springs, heavy", note: "Heavier loads and longer holds, for people who know the machine." },
};
export const LEVEL_ORDER: Level[] = ["asas", "alir", "kuat"];

/** The event a link further down the page sends to show only one level in the timetable. */
export const ASK_LEVEL = "ln-ask-level";

/* ───────── the people ───────── */

export type TeacherId = "aina" | "shuwen" | "devan";

export const TEACHERS: Record<TeacherId, { name: string; short: string; years: number; teaches: Level[]; line: string; photo: string; alt: string }> = {
  aina: {
    name: "Aina Zulkifli",
    short: "Aina",
    years: 15,
    teaches: ["asas", "alir"],
    line: "Opened Lentur in 2019, after eight years of teaching in other people’s studios. Takes most of the first classes.",
    photo: `${IMG}/aina.webp`,
    alt: "Aina in a charcoal sports hijab, one arm resting on the footbar of a reformer",
  },
  shuwen: {
    name: "Tan Shu Wen",
    short: "Shu Wen",
    years: 6,
    teaches: ["alir", "kuat"],
    line: "A former competitive swimmer. Quiet, exact classes that are harder than they look.",
    photo: `${IMG}/shuwen.webp`,
    alt: "Shu Wen in a pale grey top and a high ponytail, arms loosely folded in front of a reformer",
  },
  devan: {
    name: "Devan Nair",
    short: "Devan",
    years: 8,
    teaches: ["asas", "kuat"],
    line: "A physiotherapist first. The one to book if you are recovering from a back or knee injury.",
    photo: `${IMG}/devan.webp`,
    alt: "Devan in a black t-shirt, standing in front of a reformer in morning light",
  },
};
export const TEACHER_ORDER: TeacherId[] = ["aina", "shuwen", "devan"];

/* ───────── the week ───────── */

export const CLASS_MINUTES = 50;

export type Slot = { at: number; level: Level; teacher: TeacherId };

const slot = (hour: number, minute: number, level: Level, teacher: TeacherId): Slot => ({ at: hour * 60 + minute, level, teacher });

/** Sunday is 0, the way a clock in Kuala Lumpur reports it. */
export const WEEK: Slot[][] = [
  // Sunday
  [slot(8, 0, "asas", "aina"), slot(9, 15, "alir", "shuwen"), slot(10, 30, "kuat", "shuwen"), slot(11, 45, "asas", "devan")],
  // Monday
  [slot(6, 45, "alir", "shuwen"), slot(8, 0, "asas", "aina"), slot(9, 15, "kuat", "devan"), slot(12, 30, "asas", "devan"), slot(18, 0, "asas", "aina"), slot(19, 15, "alir", "shuwen"), slot(20, 30, "kuat", "shuwen")],
  // Tuesday
  [slot(6, 45, "kuat", "devan"), slot(8, 0, "alir", "aina"), slot(9, 15, "asas", "aina"), slot(12, 30, "asas", "devan"), slot(18, 0, "alir", "shuwen"), slot(19, 15, "kuat", "devan"), slot(20, 30, "alir", "aina")],
  // Wednesday
  [slot(6, 45, "alir", "aina"), slot(8, 0, "asas", "devan"), slot(9, 15, "alir", "shuwen"), slot(12, 30, "kuat", "shuwen"), slot(18, 0, "asas", "aina"), slot(19, 15, "alir", "aina"), slot(20, 30, "kuat", "devan")],
  // Thursday
  [slot(6, 45, "kuat", "shuwen"), slot(8, 0, "alir", "shuwen"), slot(9, 15, "asas", "aina"), slot(12, 30, "kuat", "devan"), slot(18, 0, "alir", "aina"), slot(19, 15, "asas", "devan"), slot(20, 30, "kuat", "devan")],
  // Friday
  [slot(6, 45, "alir", "aina"), slot(8, 0, "kuat", "devan"), slot(9, 15, "asas", "devan"), slot(17, 30, "alir", "shuwen"), slot(18, 45, "asas", "aina")],
  // Saturday
  [slot(7, 30, "alir", "shuwen"), slot(8, 45, "asas", "aina"), slot(10, 0, "kuat", "devan"), slot(11, 15, "alir", "aina"), slot(12, 30, "asas", "devan")],
];

export const DAY_NAMES = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
export const DAY_SHORT = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

/** 6:45 am, 12:30 pm: the clock as the timetable on the studio door prints it. */
export function clock(at: number) {
  const hour = Math.floor(at / 60);
  const minute = at % 60;
  return { time: `${hour % 12 === 0 ? 12 : hour % 12}:${String(minute).padStart(2, "0")}`, half: hour < 12 ? "am" : "pm" };
}

/* ───────── the floor: eight reformers, numbered as on the brass tags at their feet ───────── */

/** Where each reformer lies in the photographs taken from above, footbar and all, as percentages of their width and height. */
export type Bed = { n: number; x: number; y: number; w: number; h: number; where: string };

const ROWS = [
  { y: 11, where: "by the window" },
  { y: 31.7, where: "second row" },
  { y: 52.4, where: "third row" },
  { y: 73.5, where: "nearest the door" },
];
export const BEDS: Bed[] = ROWS.flatMap(({ y, where }, row) => [
  { n: row * 2 + 1, x: 6.3, y, w: 37.6, h: 18.4, where },
  { n: row * 2 + 2, x: 56.1, y, w: 37.4, h: 18.4, where },
]);

/** Repeatable dice, so the same class always has the same reformers taken, on the server and in the browser. */
function dice(seed: number) {
  let s = Math.imul(seed ^ 0x9e3779b9, 0x85ebca6b) >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** The reformers already booked for a class. Early mornings, evenings and weekends fill; the lunch class rarely does. */
export function takenFor(weekday: number, index: number): number[] {
  const at = WEEK[weekday][index].at;
  const next = dice(weekday * 1000 + at);
  const busy = at < 8 * 60 || at >= 18 * 60 || weekday === 0 || weekday === 6;
  const count = Math.min(BEDS.length, Math.floor((busy ? 3.4 : 1.6) + next() * 5));
  const order = BEDS.map((bed) => bed.n);
  for (let i = order.length - 1; i > 0; i--) {
    const j = Math.floor(next() * (i + 1));
    [order[i], order[j]] = [order[j], order[i]];
  }
  return order.slice(0, count).sort((x, y) => x - y);
}

/* ───────── the movement: footwork, from the carriage at home to legs long ───────── */

export type Frame = { name: string; cue: string; working: string; photo: string; large: string; alt: string };

const frame = (n: number, words: Omit<Frame, "photo" | "large">): Frame => ({ ...words, photo: `${IMG}/move-${n}.webp`, large: `${IMG}/move-${n}-2x.webp` });

export const FRAMES: Frame[] = [
  frame(1, { name: "Home", cue: "Heels on the bar. Spine long, ribs heavy.", working: "Nothing yet. Find where your pelvis sits level.", alt: "An instructor lying on a reformer, heels on the footbar and knees fully bent, the carriage all the way in" }),
  frame(2, { name: "Press", cue: "Push the bar away through your heels.", working: "Thighs and seat, to start the push.", alt: "The same instructor a quarter of the way out, knees at a right angle" }),
  frame(3, { name: "Halfway", cue: "Knees over your second toes, tailbone down.", working: "Thighs, seat, and the deep abdominals that hold you still.", alt: "The same instructor halfway out, legs half extended" }),
  frame(4, { name: "Reach", cue: "Grow longer. Do not lock.", working: "The backs of the legs take over from the fronts.", alt: "The same instructor nearly all the way out, legs almost straight" }),
  frame(5, { name: "Long", cue: "Now resist the springs, all the way home.", working: "Everything. Coming back slowly is the exercise.", alt: "The same instructor with both legs long and the carriage all the way out, the springs stretched" }),
];

/** How far the carriage is out in each photograph, as a share of its full travel. Measured on the photographs, like CARRIAGE. */
export const STOPS = [0, 0.2401, 0.5729, 0.8719, 1];

/** The machine in the photographs, as percentages of their width. The drawing under them is made to these. */
export const CARRIAGE = { bed: 5.2, end: 95.9, bar: 13.9, left: 20.2, width: 33.4, travel: 22.1 };

/** The same travel, on the studio's own tape measure. */
export const TRAVEL_CM = 60;

/** What is on the spring bar for footwork. */
export const FOOTWORK_SPRINGS: Tone[] = ["red", "red", "blue"];

/* ───────── packs ───────── */

export type Pack = { classes: number; total: number; valid: string; note: string };

export const PACKS: Pack[] = [
  { classes: 1, total: 85, valid: "Use it within a month", note: "One class, no strings." },
  { classes: 5, total: 390, valid: "Use them within two months", note: "A class a week, with room to miss a few." },
  { classes: 10, total: 720, valid: "Use them within four months", note: "The one most people keep. Share it with one other person if you like." },
  { classes: 20, total: 1300, valid: "Use them within eight months", note: "Twice a week for most of the year. Share it with one other person." },
];
