/**
 * The tooth chart's data: the eight kinds of tooth in a jaw, what usually goes wrong with each, and what
 * Geraham charges to fix it. Prices are the clinic's own made-up price list, in ringgit.
 * Where each tooth sits in the photograph is in outlines.ts.
 */

export type Fix = {
  name: string;
  /** When this is the answer, in a few words. */
  when: string;
  /** A range in ringgit, without the "RM". */
  price: string;
  visits: string;
  time: string;
};

export type Kind = {
  id: string;
  name: string;
  malay: string;
  /** One true thing about this kind of tooth that explains why it ends up in the chair. */
  about: string;
  fixes: [Fix, Fix, Fix];
};

const scale: Fix = { name: "Scale and polish", when: "Tartar you can feel with your tongue, gums that bleed when you brush.", price: "120 to 180", visits: "1 visit", time: "15 to 30 min" };

export const kinds: Kind[] = [
  {
    id: "central",
    name: "Central incisor",
    malay: "Gigi kacip tengah",
    about: "A saliva gland opens right behind the lower front teeth, so tartar builds here faster than anywhere else.",
    fixes: [
      scale,
      { name: "Bonding a chip", when: "A corner knocked off by a fall, a fork or a bottle top.", price: "150 to 300", visits: "1 visit", time: "30 min" },
      { name: "Braces", when: "Crowding that gets tighter every year. Paid monthly, no interest.", price: "5,500 to 8,500", visits: "Monthly, 18 months", time: "20 min each" },
    ],
  },
  {
    id: "lateral",
    name: "Lateral incisor",
    malay: "Gigi kacip sisi",
    about: "Thin teeth with thin enamel. Decay starts between them, where only an X-ray and floss can reach.",
    fixes: [
      scale,
      { name: "Tooth-coloured filling", when: "A dark line between two front teeth.", price: "150 to 280", visits: "1 visit", time: "40 min" },
      { name: "Root canal", when: "A tooth that took a knock years ago and has gone grey.", price: "600 to 900", visits: "2 visits", time: "45 min each" },
    ],
  },
  {
    id: "canine",
    name: "Canine",
    malay: "Gigi taring",
    about: "The longest root in the mouth. Canines sit on the corner, so they take the worst of hard brushing.",
    fixes: [
      { name: "Gum-line filling", when: "A notch worn at the gum that stings with cold drinks.", price: "120 to 220", visits: "1 visit", time: "30 min" },
      { name: "Root canal", when: "A deep ache that lingers after hot food.", price: "650 to 950", visits: "2 visits", time: "45 min each" },
      { name: "Crown", when: "A canine too broken down for a filling to hold.", price: "1,400 to 2,200", visits: "2 visits", time: "45 min each" },
    ],
  },
  {
    id: "premolar-1",
    name: "First premolar",
    malay: "Geraham kecil pertama",
    about: "Decay here hides on the side that touches the next tooth. Most of it is found on an X-ray, not in the mirror.",
    fixes: [
      { name: "Tooth-coloured filling", when: "A shadow between the teeth on the X-ray.", price: "130 to 250", visits: "1 visit", time: "40 min" },
      { name: "Root canal", when: "Pain when you bite, or a pimple on the gum.", price: "800 to 1,200", visits: "2 visits", time: "60 min each" },
      { name: "Extraction for braces", when: "Taken out to make room when the jaw is crowded.", price: "100 to 200", visits: "1 visit", time: "20 min" },
    ],
  },
  {
    id: "premolar-2",
    name: "Second premolar",
    malay: "Geraham kecil kedua",
    about: "Two cusps and a deep groove between them. One hard bite on a bone or an ice cube can split a cusp off.",
    fixes: [
      { name: "Tooth-coloured filling", when: "A cavity in the groove or between the teeth.", price: "130 to 250", visits: "1 visit", time: "40 min" },
      { name: "Onlay or crown", when: "A cusp has cracked off and a filling would not last.", price: "1,400 to 2,200", visits: "2 visits", time: "45 min each" },
      { name: "Root canal", when: "A crack that has reached the nerve.", price: "800 to 1,200", visits: "2 visits", time: "60 min each" },
    ],
  },
  {
    id: "molar-1",
    name: "First molar",
    malay: "Geraham pertama",
    about: "The first adult tooth to arrive, at about six, and the one we fill more than any other.",
    fixes: [
      { name: "Tooth-coloured filling", when: "A cavity in the grooves of the chewing surface.", price: "150 to 280", visits: "1 visit", time: "45 min" },
      { name: "Root canal", when: "Pain that wakes you at night. Three or four canals to clean.", price: "1,200 to 1,800", visits: "2 or 3 visits", time: "60 min each" },
      { name: "Crown", when: "A molar with a root filling needs a cap to stop it splitting.", price: "1,400 to 2,200", visits: "2 visits", time: "45 min each" },
    ],
  },
  {
    id: "molar-2",
    name: "Second molar",
    malay: "Geraham kedua",
    about: "It does the heaviest chewing and it is the hardest to reach with a brush, which is a bad pair of facts.",
    fixes: [
      { name: "Tooth-coloured filling", when: "Decay on the back surface, often from a wisdom tooth leaning on it.", price: "150 to 280", visits: "1 visit", time: "45 min" },
      { name: "Root canal", when: "A throbbing ache that painkillers only dull.", price: "1,300 to 1,900", visits: "2 or 3 visits", time: "60 min each" },
      { name: "Night guard", when: "Hairline cracks and a sore jaw from grinding in your sleep.", price: "350 to 600", visits: "2 visits", time: "20 min each" },
    ],
  },
  {
    id: "wisdom",
    name: "Wisdom tooth",
    malay: "Gigi bongsu",
    about: "It arrives last, usually after 17, and often has nowhere to go. Half through the gum and swollen is the classic.",
    fixes: [
      { name: "Clean under the gum", when: "The gum over it is swollen and it hurts to open wide.", price: "80 to 150", visits: "1 visit", time: "20 min" },
      { name: "Simple extraction", when: "It is fully through and there is nothing for it to bite against.", price: "150 to 300", visits: "1 visit", time: "30 min" },
      { name: "Minor surgery", when: "It is lying sideways under the gum. X-ray first, stitches after.", price: "700 to 1,400", visits: "1 visit and a review", time: "45 to 60 min" },
    ],
  },
];

/** What the panel offers before a tooth is chosen: the three ways most people start. */
export const starters: [Fix, Fix, Fix] = [
  { name: "Check-up with X-ray", when: "You are not sure which tooth it is, or it has been a few years.", price: "90", visits: "1 visit", time: "25 min" },
  scale,
  { name: "Toothache visit, same day", when: "We find the cause and stop the pain. Anything more is quoted before it starts.", price: "60", visits: "1 visit", time: "20 min" },
];

/** The lowest price among a tooth's usual fixes, as it is printed. */
export function from(kind: Kind) {
  const lowest = (fix: Fix) => fix.price.split(" to ")[0];
  const value = (price: string) => Number(price.replace(",", ""));
  return kind.fixes.map(lowest).reduce((a, b) => (value(b) < value(a) ? b : a));
}

export type Tooth = {
  /** The tooth's number in the two-digit system dentists write on charts. */
  fdi: number;
  /** The number of the same tooth in the upper jaw. */
  upper: number;
  side: "left" | "right";
  kind: Kind;
};

/**
 * All sixteen, in the order they sit along the arch, so the arrow keys walk round it. The photograph looks down on a lower
 * jaw with the front teeth at the top, so the wearer's left (the 30s) is on the left and their right (the 40s) on the right.
 */
export const teeth: Tooth[] = [38, 37, 36, 35, 34, 33, 32, 31, 41, 42, 43, 44, 45, 46, 47, 48].map((fdi) => {
  const left = fdi < 40;
  const place = fdi % 10;
  return { fdi, upper: (left ? 20 : 10) + place, side: left ? "left" : "right", kind: kinds[place - 1] };
});
