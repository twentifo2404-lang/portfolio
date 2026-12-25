"use client";

import { useState, type CSSProperties } from "react";
import { useNow } from "@/components/websites/motion";
import { Roll } from "@/components/websites/parts";
import { handoverDay, klToday, nextStart, sayDate } from "./dates";
import { estimate, levels, money, spaces } from "./data";

/** The numbered marks on the rule: both ends and every fifth of the way between. */
const FIFTHS = [0, 0.2, 0.4, 0.6, 0.8, 1];

/**
 * A price before anyone visits: the space, its floor area and a finish give a range and a number of weeks.
 * The figures come from the price book in data.ts. Each space remembers the size it was left at.
 */
export function Estimator() {
  const [space, setSpace] = useState(0);
  const [sizes, setSizes] = useState(() => spaces.map((s) => s.start));
  const [level, setLevel] = useState(1);
  const now = useNow(60000);

  const chosen = spaces[space];
  const sqft = sizes[space];
  const range = chosen.max - chosen.min;
  const { low, high, weeks } = estimate(chosen, sqft, level);
  const start = now ? nextStart(klToday(now)) : null;
  const tier = levels[level];

  return (
    <div className="sp-est">
      <fieldset className="sp-pick">
        <legend>The space</legend>
        <div className="sp-opts" data-pairs="">
          {spaces.map((item, i) => (
            <label key={item.id} className="sp-opt" data-on={i === space || undefined}>
              <input type="radio" className="sx-sr" name="sp-space" value={item.id} checked={i === space} onChange={() => setSpace(i)} />
              {item.name}
            </label>
          ))}
        </div>
        <p className="sp-pick-note">{chosen.covers}</p>
      </fieldset>

      <div className="sp-size">
        <label htmlFor="sp-size">Floor area</label>
        <p className="sp-size-read" aria-hidden="true">
          <Roll value={money(sqft)} /> sq ft
          <span>
            <Roll value={(sqft * 0.092903).toFixed(1)} /> m²
          </span>
        </p>
        {/* A steel rule: one fine tick for every step of the slider, a long one at each numbered size. */}
        <div className="sp-rule" style={{ "--along": (sqft - chosen.min) / range, "--steps": range / chosen.step } as CSSProperties}>
          <ul aria-hidden="true">
            {FIFTHS.map((at) => (
              <li key={at} style={{ "--at": at } as CSSProperties}>
                {money(Math.round(chosen.min + range * at))}
              </li>
            ))}
          </ul>
          <input
            id="sp-size"
            type="range"
            min={chosen.min}
            max={chosen.max}
            step={chosen.step}
            value={sqft}
            onChange={(event) => setSizes((was) => was.map((value, i) => (i === space ? Number(event.target.value) : value)))}
            aria-valuetext={`${sqft} square feet`}
          />
        </div>
      </div>

      <fieldset className="sp-pick">
        <legend>The finish</legend>
        <div className="sp-opts">
          {levels.map((item, i) => (
            <label key={item.id} className="sp-opt" data-on={i === level || undefined}>
              <input type="radio" className="sx-sr" name="sp-level" value={item.id} checked={i === level} onChange={() => setLevel(i)} />
              {item.name}
            </label>
          ))}
        </div>
        <p className="sp-pick-note">{tier.gist}</p>
      </fieldset>

      <div className="sp-answer">
        <p className="sx-sr" role="status">
          {chosen.name}, {sqft} square feet, {tier.name} finish: RM {money(low)} to RM {money(high)}, about {weeks} weeks.
        </p>
        <p className="sp-answer-label">Jobs like this have come to</p>
        <p className="sp-answer-price" aria-hidden="true">
          <span>RM</span> <Roll value={money(low)} /> <span>to</span> <Roll value={money(high)} />
        </p>
        <dl className="sp-answer-facts">
          <div>
            <dt>On site</dt>
            <dd>
              <Roll value={String(weeks)} /> weeks
            </dd>
          </div>
          <div>
            <dt>Start</dt>
            <dd>{start ? sayDate(start, false) : "a Monday"}</dd>
          </div>
          <div>
            <dt>Keys back</dt>
            <dd>{start ? sayDate(handoverDay(start, weeks), false) : "a Friday"}</dd>
          </div>
        </dl>
        <p className="sp-answer-label">{tier.name} includes</p>
        <ul className="sp-answer-list" key={tier.id}>
          {tier.includes.map((line, i) => (
            <li key={line} style={{ "--i": i } as CSSProperties}>
              {line}
            </li>
          ))}
        </ul>
        <a
          className="sp-btn"
          href="#visit"
          data-demo={`On a real site this sends "${chosen.name}, ${money(sqft)} sq ft, ${tier.name} finish" to Siap and books a free site visit.`}
        >
          Send me this as a quote
        </a>
        <p className="sp-answer-small">A range, not a quote. The figure in your contract is fixed after one site visit and does not move.</p>
      </div>
    </div>
  );
}
