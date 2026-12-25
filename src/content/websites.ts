/**
 * The sample websites listed at /websites. Each is a full page under src/app/websites/<slug>,
 * built for a made-up business to show what a site for that kind of business can be.
 */

export type SampleSite = {
  slug: string;
  /** The kind of business, as a visitor would say it. */
  kind: string;
  /** The made-up business. */
  name: string;
  where: string;
  /** One sentence on what this sample does that a template would not. */
  line: string;
  /** What to try on the page. */
  tries: string[];
  /** Colours of its panel on the list, taken from the sample itself. */
  panel: string;
  ink: string;
  accent: string;
  accentInk: string;
};

export const sampleSites: SampleSite[] = [
  {
    slug: "cafe",
    kind: "Café",
    name: "O Kosong",
    where: "A kopitiam in Ipoh",
    line: "A film-still of a photo opens the page, the menu shows each dish as you point at it, and a batch of beans roasts as you scroll.",
    tries: ["Point at the menu", "Scroll through a roast", "Watch the intro light up"],
    panel: "#f1ecdf",
    ink: "#0a1610",
    accent: "#0a1610",
    accentInk: "#f1ecdf",
  },
  {
    slug: "laundry",
    kind: "Laundry",
    name: "Pusing",
    where: "A 24-hour self-service dobi",
    line: "See which machines are free right now, and work out which drum your load needs.",
    tries: ["Watch the live machine board", "Scroll through the four steps", "Count what fits in a drum"],
    panel: "#c4b0ff",
    ink: "#1d1554",
    accent: "#ff6a2b",
    accentInk: "#1d1554",
  },
  {
    slug: "apparel",
    kind: "Clothing label",
    name: "Senget",
    where: "Streetwear from Kuala Lumpur",
    line: "Everything sits a few degrees off, leans harder when you scroll fast, and straightens when you look.",
    tries: ["Slide new outfits onto the model", "Add a tee to the bag", "Walk the lookbook sideways"],
    panel: "#ffd60a",
    ink: "#000000",
    accent: "#000000",
    accentInk: "#ffd60a",
  },
  {
    slug: "detailing",
    kind: "Car detailing",
    name: "Kilat",
    where: "A coating studio in Shah Alam",
    line: "Scroll to wash the car, drag to compare the paint before and after, and run an inspection lamp over the bonnet.",
    tries: ["Scroll the wash", "Drag the before and after", "Move the lamp over the paint"],
    panel: "#000000",
    ink: "#ffffff",
    accent: "#ffb224",
    accentInk: "#000000",
  },
  {
    slug: "homestay",
    kind: "Homestay",
    name: "Tepi Bendang",
    where: "A kampung house in Yan, Kedah",
    line: "The page is one whole day at the house: scroll from the dawn mist to the fireflies.",
    tries: ["Watch the sky change", "Point at the hours of the day", "Pick a month to visit"],
    panel: "linear-gradient(165deg, #2a2a5c 0%, #8d4f86 48%, #f0a868 100%)",
    ink: "#fbf3df",
    accent: "#fbf3df",
    accentInk: "#1c1a2b",
  },
  {
    slug: "salon",
    kind: "Hair salon",
    name: "Helai",
    where: "A colour salon in Bangsar",
    line: "One model in five hair colours. Slide along the shade card and the new colour runs down her hair and out across the page.",
    tries: ["Slide through the shades", "Compare prices by stylist", "Find the next free chair"],
    panel: "#efedea",
    ink: "#191516",
    accent: "#ad4f24",
    accentInk: "#ffffff",
  },
  {
    slug: "dental",
    kind: "Dental clinic",
    name: "Geraham",
    where: "A clinic in Subang Jaya",
    line: "Point at the tooth that hurts and see what it usually needs, what that costs and how long it takes.",
    tries: ["Point at a sore tooth", "Flip the pain switch", "Walk through a first visit"],
    panel: "#c6ebdb",
    ink: "#0f3329",
    accent: "#0f3329",
    accentInk: "#ffffff",
  },
  {
    slug: "pilates",
    kind: "Pilates studio",
    name: "Lentur",
    where: "A reformer studio in Taman Tun",
    line: "Scroll to press the carriage out, and read the cue and the springs at every position.",
    tries: ["Slide the carriage", "Pick a class, then a reformer", "Slide between class packs"],
    panel: "#dcc19a",
    ink: "#26231e",
    accent: "#26231e",
    accentInk: "#f3ede2",
  },
  {
    slug: "renovation",
    kind: "Renovation contractor",
    name: "Siap",
    where: "A contractor in Petaling Jaya",
    line: "One kitchen, seen from the same spot for eight weeks. Scroll from the old tiles to the day the keys come back.",
    tries: ["Scroll through eight weeks", "Price a job of your own", "Read the site diary"],
    panel: "#1a4cb0",
    ink: "#ffffff",
    accent: "#ffffff",
    accentInk: "#1a4cb0",
  },
];

/** The short section on the home page that leads here. */
export const websitesTeaser = {
  title: "Websites for businesses",
  intro:
    "Need one for your café, salon or clinic? I built nine sample sites for nine kinds of business, each designed and animated from scratch. Open one and play with it.",
  cta: "See all nine samples",
};
