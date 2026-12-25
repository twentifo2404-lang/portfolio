"use client";

import { useState, type CSSProperties } from "react";
import { Reveal, useNow } from "@/components/websites/motion";

/**
 * "When to come": the twelve months as a row of radio buttons over one photograph of the fields.
 * Choosing (or pointing at) a month regrades the fields in the photo to how they look then: flooded and
 * reflecting the mountain, thin with seedlings, green, gold, or cut. Kedah plants twice a year, so the
 * cycle runs twice. The regrading is all in the stylesheet; this only says which look is showing.
 */

type Look = "mirror" | "seedling" | "lush" | "gold" | "stubble";

const LOOKS: Record<Look, string> = {
  mirror: "Flooded, like a mirror",
  seedling: "Seedlings over water",
  lush: "Deep green",
  gold: "Gold",
  stubble: "After the harvest",
};

const MONTHS: { short: string; name: string; look: Look; advice: string }[] = [
  { short: "Jan", name: "January", look: "gold", advice: "Harvest. The combines start at first light and the whole kampung smells of straw." },
  { short: "Feb", name: "February", look: "stubble", advice: "Cut and resting. The widest views of the year, and egrets on every field." },
  { short: "Mac", name: "March", look: "mirror", advice: "The fields are flooded for planting and hold the whole mountain upside down. Come for the sunrise." },
  { short: "Apr", name: "April", look: "seedling", advice: "Seedlings in neat rows over the water. Still a mirror at dawn, green by noon." },
  { short: "Mei", name: "May", look: "lush", advice: "Knee-high and very bright. The classic green, and the quietest month on the roads." },
  { short: "Jun", name: "June", look: "lush", advice: "Waist-high and moving in the wind. The bunds are dry, so this is cycling weather." },
  { short: "Jul", name: "July", look: "gold", advice: "The second crop ripens. Gold fields under a blue mountain, with harvest late in the month." },
  { short: "Ogos", name: "August", look: "stubble", advice: "After the harvest the empty fields fill with kites in the evenings." },
  { short: "Sep", name: "September", look: "mirror", advice: "Flooded again for the main season. Rain most afternoons, mirrors every morning." },
  { short: "Okt", name: "October", look: "seedling", advice: "Planting month. Tractors, mud and long lines of new green." },
  { short: "Nov", name: "November", look: "lush", advice: "Deep green and wet. Bring a book: rain on a zinc roof is the entertainment." },
  { short: "Dis", name: "December", look: "lush", advice: "Tall and heavy, just starting to yellow. School holidays, so book early." },
];

export function Season({ photo }: { photo: string }) {
  const [picked, setPicked] = useState(4);
  const [pointed, setPointed] = useState<number | null>(null);
  const now = useNow(30 * 60_000);
  const thisMonth = now ? now.getMonth() : -1;
  const month = MONTHS[pointed ?? picked];

  return (
    <div className="tb-season" data-look={month.look}>
      <Reveal as="figure" className="tb-season-view" margin="0px 0px -16% 0px">
        <div className="tb-season-clip">
          <div className="tb-season-stack" style={{ "--tb-photo": `url(${photo})` } as CSSProperties}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={photo} alt="Two people cycling along the path between the paddy fields towards Gunung Jerai" width={1536} height={1024} loading="lazy" decoding="async" />
            <div className="tb-grade tb-grade-gold" aria-hidden="true" />
            <div className="tb-grade tb-grade-stubble" aria-hidden="true" />
            <div className="tb-grade tb-grade-water" aria-hidden="true">
              <i />
            </div>
          </div>
        </div>
      </Reveal>

      <div className="tb-season-bar">
        <p className="tb-season-say">
          <strong>
            {month.name}. {LOOKS[month.look]}.
          </strong>
          <span>{month.advice}</span>
        </p>
        <p className="sx-sr" aria-live="polite">
          {MONTHS[picked].name}: {LOOKS[MONTHS[picked].look]}. {MONTHS[picked].advice}
        </p>

        <fieldset className="tb-months">
          <legend className="sx-sr">Month of your visit</legend>
          {MONTHS.map((m, i) => (
            <label
              key={m.name}
              className="tb-month"
              data-look={m.look}
              data-on={i === picked || undefined}
              data-now={i === thisMonth || undefined}
              style={{ "--i": i } as CSSProperties}
              onPointerEnter={(e) => e.pointerType === "mouse" && setPointed(i)}
              onPointerLeave={() => setPointed(null)}
            >
              <input type="radio" className="sx-sr" name="tb-month" value={m.name} checked={i === picked} onChange={() => setPicked(i)} />
              <span className="tb-month-swatch" aria-hidden="true" />
              <span className="tb-month-name">
                <span aria-hidden="true">{m.short}</span>
                <span className="sx-sr">
                  {m.name}, {LOOKS[m.look].toLowerCase()}
                  {i === thisMonth ? " (this month)" : ""}
                </span>
              </span>
            </label>
          ))}
        </fieldset>
      </div>
    </div>
  );
}
