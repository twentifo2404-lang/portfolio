/** Everything Siap says about its work: the job that the page runs through, the trades, the price book, the finished jobs. */

export const IMG = "/websites/renovation";

/* ───────── the job on the sheet ───────── */

/** One kitchen, eight weeks, one fixed sum. `days` runs to the Friday of the last week, which is handover day. */
export const JOB = { name: "Kitchen, Seksyen 17", area: "9.4 m²", sum: 38000, weeks: 8, days: 54 };

export type Stage = {
  id: string;
  /** The week this photograph was taken. */
  week: number;
  name: string;
  /** For the axis under the chart, where there is little room. */
  short: string;
  note: string;
  /** Share of the contract sum paid once this point is reached. */
  paid: number;
  /** Where this photograph's strip begins when all five are shown side by side, as a share of the width. */
  from: number;
  alt: string;
};

/** Five photographs of the one kitchen from the one tripod. Each is uncovered over the one before it. */
export const stages: Stage[] = [
  {
    id: "0",
    week: 0,
    name: "As it was",
    short: "Start",
    note: "Survey day. We measure every wall and price the lot. You get one figure, and it does not move.",
    paid: 10,
    from: 0,
    alt: "The kitchen before the works: small cream wall tiles with a brown border, brown laminate cabinets, an old steel sink under the window and a gas cylinder on the floor",
  },
  {
    id: "1",
    week: 1,
    name: "Hacked back",
    short: "Hack",
    note: "Cabinets, tiles and old plaster come out, back to the brick. The rubble is off site by Friday.",
    paid: 30,
    from: 0.27,
    alt: "The same kitchen stripped to bare brick walls and a concrete floor, with rubble sacks tied up along one side",
  },
  {
    id: "3",
    week: 3,
    name: "First fix",
    short: "First fix",
    note: "New wiring in conduit, new pipes tested overnight, and every wall rendered flat and true.",
    paid: 60,
    from: 0.42,
    alt: "The same kitchen with fresh grey render on the walls, new conduits and socket boxes, new pipes under the window and a level screed floor",
  },
  {
    id: "5",
    week: 5,
    name: "Tiles and carcasses",
    short: "Tiles",
    note: "The floor is laid and grouted. Cabinet bodies go in dead level before a single door is hung.",
    paid: 90,
    from: 0.55,
    alt: "The same kitchen with grey floor tiles laid, white wall tiles up and bare plywood cabinet carcasses fitted along two walls",
  },
  {
    id: "8",
    week: 8,
    name: "Handover",
    short: "Handover",
    note: "Doors, worktop and lights on, a deep clean, and your keys back on the date in the contract.",
    paid: 100,
    from: 0.7,
    alt: "The same kitchen finished: light oak cabinets, a white worktop, an oven and hob, a sink under the window and the lights on",
  },
];

/**
 * As-built sizes, drawn over the handover photograph. The positions are its own pixels (1536 by 1024), read off a grid
 * laid over it; the first three lie on the wall that faces the camera, the last on the front of the cabinets.
 * They add up: 850 to the worktop and 1850 above it is a 2700 ceiling, and 3600 by 2600 is the 9.4 m² floor.
 */
export const sizes = [
  { id: "wall", mm: 3600, from: [384, 249], to: [1171, 249] },
  { id: "window", mm: 2400, from: [514, 344], to: [1031, 344] },
  { id: "above", mm: 1850, from: [447, 221], to: [447, 626] },
  { id: "worktop", mm: 850, from: [308, 643], to: [308, 849] },
] as const;

/** The programme, in weeks from the start. `side` is where the name fits: after its bar, or before it. */
export const trades = [
  { name: "Hacking", from: 0, to: 1, side: "after" },
  { name: "Wiring", from: 1, to: 3, side: "after" },
  { name: "Plumbing", from: 1.4, to: 2.8, side: "after" },
  { name: "Tiling", from: 3, to: 5, side: "after" },
  { name: "Carpentry", from: 4, to: 7.2, side: "before" },
  { name: "Paint", from: 6.2, to: 7.5, side: "before" },
  { name: "Cleaning", from: 7.5, to: 8, side: "before" },
] as const;

/* ───────── the price book, for the estimator ───────── */

export type Space = {
  id: string;
  name: string;
  /** Square feet: the smallest and largest we take on, where the slider starts, and its step. A fifth of the range is a round number. */
  min: number;
  max: number;
  start: number;
  step: number;
  /** Ringgit a square foot at each finish level. */
  rate: [number, number, number];
  /** Weeks: a fixed part, plus a part that grows with the floor area. */
  weeks: { base: number; per100: number };
  covers: string;
};

export const spaces: Space[] = [
  { id: "kitchen", name: "Kitchen", min: 60, max: 210, start: 100, step: 5, rate: [240, 360, 540], weeks: { base: 5, per100: 2.6 }, covers: "Hacking, wiring, plumbing, tiles, cabinets, worktop and paint." },
  { id: "bathroom", name: "Bathroom", min: 30, max: 105, start: 50, step: 5, rate: [260, 380, 560], weeks: { base: 1.9, per100: 3.4 }, covers: "Waterproofing, tiles, new pipes, fittings, a vanity and a shower screen." },
  { id: "condo", name: "Whole condo", min: 600, max: 1850, start: 950, step: 50, rate: [48, 82, 128], weeks: { base: 5, per100: 0.62 }, covers: "Every room: kitchen, bathrooms, built-ins, floors, lights and paint." },
  { id: "terrace", name: "Terrace, ground floor", min: 500, max: 1500, start: 800, step: 50, rate: [62, 98, 150], weeks: { base: 5.4, per100: 0.7 }, covers: "Living, dining, kitchen and one bathroom, with new wiring throughout." },
];

export const levels = [
  {
    id: "basic",
    name: "Basic",
    gist: "Sound and plain. Made to be lived in or rented out.",
    includes: ["Laminate on plywood carcasses", "Ceramic tiles, 600 by 600", "Solid-surface worktop", "Soft-close hinges"],
  },
  {
    id: "standard",
    name: "Standard",
    gist: "What most of our clients choose for their own home.",
    includes: ["Oak veneer or matt laminate", "Porcelain tiles, 600 by 1200", "Quartz worktop, 20 mm", "Full-extension drawers", "Concealed strip lighting"],
  },
  {
    id: "premium",
    name: "Premium",
    gist: "Stone, veneer and fittings you will not need to replace.",
    includes: ["Lacquer or matched veneer", "Large-format slab tiles", "Sintered stone worktop", "Full-extension drawers", "Lights on dimmer circuits", "Appliances fitted and tested"],
  },
];

/** A price to the nearest five hundred ringgit, a little either side of the middle: site surveys move it by that much. */
export function estimate(space: Space, sqft: number, level: number) {
  const mid = space.rate[level] * sqft;
  const to500 = (value: number) => Math.round(value / 500) * 500;
  const weeks = Math.max(2, Math.round(space.weeks.base + (sqft / 100) * space.weeks.per100 + level * 0.6));
  return { low: to500(mid * 0.94), high: to500(mid * 1.07), weeks };
}

/* ───────── finished work ───────── */

/** Three of the last six handovers, with their photographs, shortest first. `focus` is the part to keep where the frame is narrower than the picture. */
export const finished = [
  {
    id: "wardrobe",
    photo: "job-wardrobe",
    focus: "64% 50%",
    job: "Wardrobe wall",
    place: "Bandar Utama",
    size: "4.2 m run",
    planned: 3,
    taken: 3,
    band: "RM 11,000 to 13,000",
    alt: "A full-height built-in wardrobe in oak and white, one pair of doors open on a rail of shirts, folded clothes and three drawers",
  },
  {
    id: "bathroom",
    photo: "job-bath",
    focus: "92% 50%",
    job: "Bathroom",
    place: "Taman Mayang",
    size: "48 sq ft",
    planned: 4,
    taken: 4,
    band: "RM 17,000 to 20,000",
    alt: "A finished bathroom with large light-grey tiles, a wall-hung oak vanity with a white basin, a matt black tap and a round mirror lit from behind",
  },
  {
    id: "condo",
    photo: "job-living",
    focus: "50% 50%",
    job: "Whole condo",
    place: "Ara Damansara",
    size: "950 sq ft",
    planned: 11,
    taken: 11,
    band: "RM 74,000 to 84,000",
    alt: "A finished condominium living room: an oak television wall with a long floating console, pale plank flooring, a grey sofa and palm trees beyond the balcony doors",
  },
];

/** The other three. `late` is in days past the planned weeks; the penalty is RM 100 for each. */
export const ledger = [
  { job: "Terrace, ground floor", place: "SS2", size: "820 sq ft", planned: 12, late: 0, band: "RM 76,000 to 86,000" },
  { job: "Kitchen", place: "Kota Damansara", size: "130 sq ft", planned: 9, late: 2, band: "RM 45,000 to 50,000" },
  { job: "Kitchen", place: "Seksyen 17", size: "100 sq ft", planned: 8, late: 0, band: "RM 36,000 to 40,000" },
];

/* ───────── how a job runs ───────── */

/**
 * The three rules, each with a photograph of the one person who keeps them, taken in the same room from the same place:
 * at the survey, with the job half built, and on the afternoon before handover.
 */
export const rules = [
  {
    id: "price",
    name: "One price",
    text: "A fixed quote after one site visit, itemised trade by trade. If we missed something on the survey, that is our cost and not yours.",
    photo: "farid-survey",
    alt: "Farid at the first site visit, writing on a clipboard in the old kitchen: cream wall tiles with a brown border, brown laminate cabinets, and a tape measure pulled out along the worktop",
  },
  {
    id: "person",
    name: "One person",
    text: "Farid runs your job from survey to handover. He is on site every morning, and he is the only one you ever need to message.",
    photo: "supervisor",
    alt: "Farid, the site supervisor, in a navy polo shirt with a closed tablet at his side, standing in the same kitchen half built, its plywood cabinets not yet fitted with doors",
  },
  {
    id: "photograph",
    name: "One photograph a day",
    text: "Every working day by 6 pm you are sent a photograph and two lines: what was done, and what comes next.",
    photo: "farid-photo",
    alt: "Farid in the same kitchen finished, holding up his phone to photograph it: oak cabinet doors, a white worktop and a black tap under the window",
  },
];

/* ───────── the site diary of the kitchen job ───────── */

/**
 * One entry a working day goes to the owner. These six are from the kitchen on the sheet. Day 1 is the Monday it began.
 * `at` is how far across the photograph its subject stands: the part to keep where only a strip of it is shown.
 */
export const diary = [
  { day: 4, photo: "log-sacks", at: "34%", alt: "Four tied white rubble sacks standing against a bare brick wall", text: "Hacking finished a day early. The last sacks go on Friday morning's lorry." },
  { day: 12, photo: "log-conduit", at: "54%", alt: "Orange and white conduits running down a grey rendered wall to four steel socket boxes", text: "Conduits in on the long wall. Four double sockets at worktop height, as drawn." },
  { day: 16, photo: "log-pipes", at: "55%", alt: "New green water pipes and a white waste pipe coming up a rendered wall under a window", text: "New pipes held 10 bar overnight with no drop. The wall can be closed tomorrow." },
  { day: 30, photo: "log-tiling", at: "72%", alt: "A tiler's gloved hands lowering a large grey floor tile onto combed adhesive, a spirit level lying behind", text: "Floor tiles going down, 2 mm joints, checked with the long level. Grout tomorrow." },
  { day: 33, photo: "log-carcass", at: "62%", alt: "Bare plywood cabinet carcasses in a row under a window, the new pipes standing inside one of them", text: "Carcasses fixed. The window run sat 3 mm low at one end, so it is packed out level." },
  { day: 53, photo: "log-tap", at: "66%", alt: "A black mixer tap over a steel sink in a white worktop, a small plant beside it and oak doors below", text: "Tap, sink and hob tested. Deep clean done. Handover tomorrow at 10 am." },
];

export const money = (value: number) => String(value).replace(/\B(?=(\d{3})+(?!\d))/g, ",");
