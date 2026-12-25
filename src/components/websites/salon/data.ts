/** Everything Helai says and charges, in one place. The people, the street and the prices are made up. */

export const IMG = "/websites/salon";

export type ShadeId = "hitam" | "koko" | "tembaga" | "madu" | "abu";

export type Shade = {
  id: ShadeId;
  name: string;
  /** What the Malay name means, in a word or two. */
  gloss: string;
  /** The colourist's number for it: how light it is, then its tone. */
  tone: string;
  /** The colour of the hair as photographed, for large type. 3:1 or better on the page. */
  hair: string;
  /** The same hair in shadow, for small text and for fills with pale text on them. 5:1 or better both ways. */
  deep: string;
  /** What the appointment involves. */
  visit: string;
  /** Hours in the chair. */
  chair: string;
  from: number;
  weeks: number;
  upkeep: string;
  /** The one thing to know about looking after this colour at home. */
  care: string;
  alt: string;
};

export const SHADES: Shade[] = [
  {
    id: "hitam",
    name: "Hitam",
    gloss: "Soft natural black",
    tone: "2.0",
    hair: "#2a2322",
    deep: "#2f2725",
    visit: "One colour from root to tip, then a clear gloss, so the black reads soft and never blue.",
    chair: "2 h 00",
    from: 220,
    weeks: 8,
    upkeep: "Roots at week six",
    care: "Black goes flat before it goes pale. A clear gloss at week five brings the shine back.",
    alt: "soft natural black",
  },
  {
    id: "koko",
    name: "Koko",
    gloss: "Chestnut brown",
    tone: "4.35",
    hair: "#5f3a2b",
    deep: "#54382d",
    visit: "One bowl over natural hair, no bleach. Brown indoors, chestnut the moment you step outside.",
    chair: "2 h 30",
    from: 260,
    weeks: 7,
    upkeep: "Gloss at week five",
    care: "Brown turns brassy in the pool. Wet your hair at the tap before you swim, and rinse straight after.",
    alt: "chestnut brown",
  },
  {
    id: "tembaga",
    name: "Tembaga",
    gloss: "Copper",
    tone: "6.44",
    hair: "#ad4f24",
    deep: "#98471f",
    visit: "Lifted two levels, then two bowls of copper: the deeper one at the root, the brighter one through the ends.",
    chair: "3 h 30",
    from: 380,
    weeks: 5,
    upkeep: "Copper mask weekly",
    care: "Copper fades first. Once a week, ten minutes with the tinted mask we send you home with.",
    alt: "bright copper",
  },
  {
    id: "madu",
    name: "Madu",
    gloss: "Honey balayage",
    tone: "8.3",
    hair: "#a8794a",
    deep: "#84592f",
    visit: "Painted on by hand, with your own roots left dark, so it grows out without a line.",
    chair: "4 h 30",
    from: 580,
    weeks: 14,
    upkeep: "Toner at week eight",
    care: "The honey is in the ends. Oil them while they are damp, and keep the iron under 180 degrees.",
    alt: "honey balayage, dark at the roots and golden at the ends",
  },
  {
    id: "abu",
    name: "Abu",
    gloss: "Mushroom ash blonde",
    tone: "8.1",
    hair: "#8f7c70",
    deep: "#6f5c50",
    visit: "Two rounds of lightening, then an ash toner. We test one strand first. If your hair says no, so do we.",
    chair: "5 h 30",
    from: 680,
    weeks: 6,
    upkeep: "Purple shampoo weekly",
    care: "Ash turns yellow before it fades. Purple shampoo once a week, two minutes and no longer.",
    alt: "ash blonde with darker roots",
  },
];

export const shadeOf = (id: ShadeId) => SHADES.find((shade) => shade.id === id) ?? SHADES[0];

/* ───────── prices ───────── */

export type Level = { id: "stylist" | "senior" | "director"; name: string; who: string; about: string; photo: string };

/** Three levels, and at a studio this size each level is one person. */
export const LEVELS: Level[] = [
  { id: "stylist", name: "Stylist", who: "Thivya", about: "Thivya. Three years on this floor, trained by the other two.", photo: "stylist-3" },
  { id: "senior", name: "Senior", who: "Wei Jie", about: "Wei Jie. Eleven years with scissors, six of them here.", photo: "stylist-2" },
  { id: "director", name: "Director", who: "Nadia", about: "Nadia. Opened Helai in 2016 and still mixes every new formula.", photo: "stylist-1" },
];

export type Service = {
  name: string;
  time: string;
  /** Stylist, senior, director. */
  prices: [number, number, number];
  /** The shades that are booked as this service. */
  shade?: ShadeId;
};

export type Group = { name: string; malay: string; photo: string; alt: string; width: number; height: number; position?: string; services: Service[] };

export const GROUPS: Group[] = [
  {
    name: "Cut",
    malay: "Gunting",
    photo: "result-tembaga",
    alt: "A copper bob from behind, cut in one clean line at the shoulder",
    width: 1024,
    height: 1536,
    position: "50% 42%",
    services: [
      { name: "Cut and blow-dry, long hair", time: "1 h 15", prices: [110, 140, 190] },
      { name: "Cut and blow-dry, short hair", time: "1 h", prices: [90, 120, 165] },
      { name: "Clippers and scissors", time: "45 min", prices: [55, 75, 100] },
      { name: "Fringe only", time: "15 min", prices: [20, 25, 35] },
    ],
  },
  {
    name: "Colour",
    malay: "Warna",
    photo: "result-madu",
    alt: "Honey balayage from behind: dark at the roots, golden through long waves to the ends",
    width: 1024,
    height: 1536,
    position: "50% 60%",
    services: [
      { name: "Roots only", time: "1 h 30", prices: [140, 170, 215] },
      { name: "One colour, root to tip", time: "2 h", prices: [220, 265, 330], shade: "hitam" },
      { name: "One colour and a gloss", time: "2 h 30", prices: [260, 315, 390], shade: "koko" },
      { name: "Lift and copper", time: "3 h 30", prices: [380, 455, 560], shade: "tembaga" },
      { name: "Balayage, painted by hand", time: "4 h 30", prices: [580, 690, 850], shade: "madu" },
      { name: "Full lift and ash toner", time: "5 h 30", prices: [680, 810, 990], shade: "abu" },
    ],
  },
  {
    name: "Treatment",
    malay: "Rawatan",
    photo: "basin",
    alt: "The backwash: a black basin with a hand shower, and the reclining chair in front of it",
    width: 1132,
    height: 1024,
    position: "0% 50%",
    services: [
      { name: "Wash and blow-dry", time: "45 min", prices: [45, 55, 70] },
      { name: "Hair spa with a head massage", time: "1 h", prices: [95, 115, 140] },
      { name: "Scalp treatment", time: "1 h", prices: [130, 155, 190] },
      { name: "Bond repair, after lightening", time: "40 min", prices: [110, 130, 160] },
    ],
  },
];

/* ───────── hours and people ───────── */

/** Opening and closing hour by weekday, Sunday first. Null is a day off. */
export const HOURS: ([number, number] | null)[] = [[10, 19], null, [11, 20], [11, 20], [11, 20], [11, 20], [10, 19]];

export type Person = {
  name: string;
  level: string;
  photo: string;
  alt: string;
  best: string;
  /** Free half-hours by weekday, Sunday first, as "HH:MM". The diary behind "next free". */
  free: string[][];
};

export const TEAM: Person[] = [
  {
    name: "Nadia",
    level: "Director",
    photo: "stylist-1",
    alt: "Nadia, in a black hijab and a charcoal apron, holding a tail comb",
    best: "Ash tones, colour correction, and whatever box dye left behind.",
    free: [["17:00"], [], [], ["16:30"], [], ["12:00"], []],
  },
  {
    name: "Wei Jie",
    level: "Senior",
    photo: "stylist-2",
    alt: "Wei Jie, in a black T-shirt and a charcoal apron, holding his scissors",
    best: "Bobs, short cuts, and fringes that sit right in this humidity.",
    free: [[], [], ["12:30", "18:00"], ["15:00"], ["11:30", "19:00"], ["17:30"], ["10:30", "16:00"]],
  },
  {
    name: "Thivya",
    level: "Stylist",
    photo: "stylist-3",
    alt: "Thivya, with a dark shoulder-length bob, holding a round brush",
    best: "Balayage, long layers, and a blow-dry that is still there on day three.",
    free: [["10:30", "14:00", "17:00"], [], ["11:00", "14:00", "18:30"], ["13:00", "17:00"], ["12:00", "16:00", "18:30"], ["11:30", "15:30"], ["12:00", "17:30"]],
  },
];
