"use client";

import { useState, type CSSProperties } from "react";
import { Roll } from "@/components/websites/parts";

/**
 * "Will it fit?" Count what is in the basket. The answer is a weight on a scale marked with the two
 * drum sizes, which washer to use, how many dryer rounds, and what it comes to.
 */

const ITEMS = [
  { key: "tee", name: "Baju-T", english: "T-shirts", one: "T-shirt", kg: 0.2, start: 8, max: 40 },
  { key: "jeans", name: "Jeans", english: "pairs of jeans", one: "pair of jeans", kg: 0.7, start: 3, max: 20 },
  { key: "towel", name: "Tuala", english: "bath towels", one: "towel", kg: 0.6, start: 4, max: 20 },
  { key: "sheet", name: "Cadar", english: "bedsheet sets", one: "bedsheet set", kg: 1.3, start: 1, max: 8 },
  { key: "toto", name: "Toto", english: "toto or comforter", one: "toto", kg: 3, start: 0, max: 6 },
] as const;

type Key = (typeof ITEMS)[number]["key"];

/** One tick per kilo, from 0 to the biggest drum. */
const TICKS = Array.from({ length: 23 }, (_, kg) => kg);

/** The cheapest set of washers that holds the load. */
function plan(kg: number) {
  let best = { n14: 0, n22: 0, cost: 0 };
  if (kg <= 0) return best;
  best.cost = Infinity;
  for (let n22 = 0; n22 <= 4; n22++) {
    for (let n14 = 0; n14 <= 6; n14++) {
      if (n14 + n22 === 0 || n14 * 14 + n22 * 22 < kg) continue;
      const cost = n14 * 5 + n22 * 9;
      if (cost < best.cost || (cost === best.cost && n14 + n22 < best.n14 + best.n22)) best = { n14, n22, cost };
    }
  }
  return best;
}

const count = (n: number, one: string, many: string) => `${["no", "one", "two", "three", "four", "five", "six"][n] ?? n} ${n === 1 ? one : many}`;

export function LoadCalc() {
  const [basket, setBasket] = useState<Record<Key, number>>(() => Object.fromEntries(ITEMS.map((i) => [i.key, i.start])) as Record<Key, number>);

  const change = (key: Key, by: number, max: number) => {
    setBasket((prev) => ({ ...prev, [key]: Math.max(0, Math.min(max, prev[key] + by)) }));
  };

  const kg = ITEMS.reduce((sum, item) => sum + basket[item.key] * item.kg, 0);
  const { n14, n22, cost: wash } = plan(kg);
  const loads = n14 + n22;
  const slow = basket.toto >= 1 || basket.towel >= 6;
  const rounds = loads === 0 ? 0 : loads + (slow ? 1 : 0);
  const dry = rounds * 5;
  const minutes = loads === 0 ? 0 : 30 + 25 * (slow ? 2 : 1);

  const verdict =
    loads === 0
      ? "Nothing in the basket yet."
      : loads === 1
        ? `One ${n22 ? 22 : 14} kg washer does it.`
        : `Too much for one drum. Split it into ${[n22 && count(n22, "22 kg load", "22 kg loads"), n14 && count(n14, "14 kg load", "14 kg loads")].filter(Boolean).join(" and ")}.`;

  return (
    <div className="ps-calc">
      <ul className="ps-items">
        {ITEMS.map((item) => (
          <li key={item.key} className="ps-item">
            <p className="ps-item-name">
              {item.name}
              <small>
                {item.english}, {item.kg} kg each
              </small>
            </p>
            <div className="ps-stepper" role="group" aria-label={item.english}>
              <button type="button" aria-label={`One fewer ${item.one}`} disabled={basket[item.key] === 0} onClick={() => change(item.key, -1, item.max)}>
                <svg viewBox="0 0 16 16" aria-hidden="true">
                  <path d="M3.5 8h9" />
                </svg>
              </button>
              <output>
                <Roll value={String(basket[item.key])} />
              </output>
              <button type="button" aria-label={`One more ${item.one}`} disabled={basket[item.key] === item.max} onClick={() => change(item.key, 1, item.max)}>
                <svg viewBox="0 0 16 16" aria-hidden="true">
                  <path d="M3.5 8h9M8 3.5v9" />
                </svg>
              </button>
            </div>
          </li>
        ))}
      </ul>

      <div className="ps-calc-out" aria-live="polite">
        <p className="ps-calc-kg">
          <Roll value={kg.toFixed(1)} />
          <span>kg</span>
        </p>

        <div className="ps-scale" data-over={loads > 1 || undefined} style={{ "--v": Math.min(1, kg / 22).toFixed(4) } as CSSProperties} aria-hidden="true">
          <svg viewBox="-0.5 0 221 14" preserveAspectRatio="none">
            {TICKS.map((t) => (
              <line key={t} x1={t * 10} x2={t * 10} y1={t === 0 || t === 14 || t === 22 ? 0 : 8} y2="14" />
            ))}
          </svg>
          <div className="ps-scale-bar">
            <i />
          </div>
          <span className="ps-scale-label">0</span>
          <span className="ps-scale-label">14 kg drum</span>
          <span className="ps-scale-label">22 kg drum</span>
        </div>

        <p className="ps-calc-verdict">{verdict}</p>
        <dl className="ps-bill">
          <div>
            <dt>Wash{loads > 1 ? `, ${loads} machines` : ""}</dt>
            <dd>RM {wash}</dd>
          </div>
          <div>
            <dt>
              Dry, {rounds} × 25 min
              {slow && loads > 0 && <small>Towels and toto dry slowly, so that includes one extra round.</small>}
            </dt>
            <dd>RM {dry}</dd>
          </div>
          <div className="ps-bill-total">
            <dt>
              All in
              {minutes > 0 && <small>about {minutes} minutes</small>}
            </dt>
            <dd>
              <Roll value={`RM ${wash + dry}`} />
            </dd>
          </div>
        </dl>
        <a className="ps-btn" href="#mesin">
          See free machines
        </a>
      </div>
    </div>
  );
}
