"use client";

import type { CSSProperties } from "react";
import { Reveal, useNow } from "@/components/websites/motion";
import { Photo } from "@/components/websites/parts";
import { dateIn } from "./clock";
import { IMG, SHADES } from "./data";
import { useSalon } from "./Salon";
import { Swap } from "./Swap";

const cares = SHADES.map((shade) => shade.care);

/** How long the colour promise runs, and the day of the first wash. */
const PROMISE = 14;
const FIRST_WASH = 2;

/** What to do at home, in the colour that was chosen, and the promise with its real dates. */
export function Aftercare() {
  const { shade, choose } = useSalon();
  const index = SHADES.indexOf(shade);
  const now = useNow(60_000);

  return (
    <section id="after" tabIndex={-1} className="hl-after" aria-labelledby="hl-after-title">
      <div className="hl-after-in">
        <Reveal className="hl-after-head">
          <h2 id="hl-after-title" className="hl-h2">
            After you leave
          </h2>
        </Reveal>

        <div className="hl-after-care">
          <ol>
            <li>Leave it alone for two days. The colour is still settling, and the first wash takes the most out of it.</li>
            <li>Then cool water, a shampoo without sulphates, and no more than three washes a week.</li>
            <li>
              <Swap lines={cares} on={index} />
            </li>
          </ol>
          <fieldset className="hl-after-pick">
            <legend>Last line is for</legend>
            {SHADES.map((item) => (
              <label key={item.id} data-on={item === shade || undefined}>
                <input type="radio" className="sx-sr" name="hl-after-shade" value={item.id} checked={item === shade} onChange={() => choose(item.id)} />
                {item.name}
              </label>
            ))}
          </fieldset>
        </div>

        <Reveal className="hl-photo hl-after-photo">
          <Photo src={`${IMG}/bowl.webp`} alt="A black bowl of copper hair colour with a tint brush resting in it, beside foils, clips and a tail comb" width={1206} height={1024} />
        </Reveal>

        <div className="hl-promise">
          <h3>The colour promise</h3>
          <p>
            If the tone is not the one we agreed on, come back within 14 days and we correct it for free. Your formula stays on file, so we start from the same bowl.
          </p>
          <div className="hl-fortnight" style={{ "--days": PROMISE } as CSSProperties}>
            <div className="hl-ticks" aria-hidden="true">
              {Array.from({ length: PROMISE + 1 }, (_, day) => (
                <span key={day} data-mark={day === 0 || day === FIRST_WASH || day === PROMISE || undefined} style={{ "--d": day } as CSSProperties} />
              ))}
            </div>
            <ul>
              <li style={{ "--d": 0 } as CSSProperties}>
                <span>Today</span>
                <strong>{now ? dateIn(now, 0) : "\u00a0"}</strong>
              </li>
              <li style={{ "--d": FIRST_WASH } as CSSProperties}>
                <span>First wash</span>
                <strong>{now ? dateIn(now, FIRST_WASH) : "\u00a0"}</strong>
              </li>
              <li style={{ "--d": PROMISE } as CSSProperties}>
                <span>Free correction until</span>
                <strong>{now ? dateIn(now, PROMISE, true) : "\u00a0"}</strong>
              </li>
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}
