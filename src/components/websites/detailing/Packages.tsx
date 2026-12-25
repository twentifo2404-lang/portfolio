"use client";

import { Fragment, useRef, useState, type CSSProperties } from "react";
import { Reveal, useInView } from "@/components/websites/motion";
import { Photo, Roll } from "@/components/websites/parts";

/**
 * Three packages, priced by the size of the car. Picking a size rolls every price to the new figure and
 * changes the car in the photograph: a compact, a sedan and an SUV shot side on from the same spot,
 * so their sizes can be compared and only the car changes.
 * Ceramic coating is the one most people come for, so it gets the photograph and the large figures;
 * the other two sit under it as plain rows.
 */

const IMG = "/websites/detailing";

/** In order of size: the photographs are stacked in this order and uncovered one over the other. */
const SIZES = [
  { id: "compact", name: "Compact", cars: "Myvi, Axia and the like", shot: "A compact hatchback, side on, under the long light strip of the studio" },
  { id: "sedan", name: "Sedan", cars: "Vios, City, Civic and the like", shot: "A four-door sedan, side on, under the long light strip of the studio" },
  { id: "suv", name: "SUV or MPV", cars: "X70, Alphard and the like", shot: "A tall family SUV, side on, under the long light strip of the studio" },
];

const COATING = {
  price: [1800, 2200, 2800],
  time: ["2 days", "2 days", "3 days"],
  includes: [
    "Single-stage machine polish first, so the coating locks in a clean finish",
    "Two layers of 9H ceramic on the paint, one on wheels and glass",
    "Twelve hours under the curing lamps before it leaves",
    "A top-up wash after one month, free",
    "Three-year warranty, on a card with your plate number",
  ],
};

const OTHERS = [
  {
    id: "correction",
    name: "Paint correction",
    price: [650, 780, 950],
    time: ["1 day", "1 day", "1.5 days"],
    note: "Clay bar, then a two-stage machine polish. Paint thickness measured before and after.",
    action: "Book a correction",
  },
  {
    id: "wash",
    name: "Wash and wax",
    price: [80, 100, 130],
    time: ["1.5 hours", "2 hours", "2.5 hours"],
    note: "Snow foam, two-bucket hand wash, wheels and arches, spray wax, interior vacuum.",
    action: "Book a wash",
  },
];

const money = (n: number) => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ",");

export function Packages() {
  const [size, setSize] = useState(1);
  const chosen = SIZES[size];
  const coat = useRef<HTMLElement>(null);
  // A browser does not fetch a photograph that is covered, so all three are asked for as the section comes near.
  const near = useInView(coat, "900px");

  return (
    <>
      <fieldset className="kl-size">
        <legend className="sx-sr">The size of your car</legend>
        <div className="kl-tabs" style={{ "--n": SIZES.length, "--at": size } as CSSProperties}>
          {SIZES.map((s, i) => (
            <label key={s.id} className="kl-tab" data-on={size === i || undefined}>
              <input type="radio" className="sx-sr" name="kl-size" value={s.id} checked={size === i} onChange={() => setSize(i)} />
              {s.name}
            </label>
          ))}
          {/* A strip light under the chosen size; it slides rather than jumps. */}
          <span className="kl-tabs-strip" aria-hidden="true" />
        </div>
        <p className="kl-size-cars">
          <span key={chosen.id} className="kl-swap">
            {chosen.cars}
          </span>
        </p>
      </fieldset>

      <article ref={coat} className="kl-coat">
        <Reveal className="kl-unveil">
          <div className="kl-coat-photo" style={{ "--at": size } as CSSProperties}>
            {SIZES.map((s, i) => (
              <Fragment key={s.id}>
                <div className="kl-car" data-i={i} style={{ "--i": i } as CSSProperties} aria-hidden={size !== i || undefined}>
                  <Photo src={`${IMG}/car-${s.id}.webp`} alt={size === i ? s.shot : ""} width={1536} height={1024} eager={near} />
                </div>
                {/* The smallest car is always there under the others; every car above it arrives behind a line of light. */}
                {i > 0 && <span className="kl-car-light" data-i={i} style={{ "--i": i } as CSSProperties} aria-hidden="true" />}
              </Fragment>
            ))}
          </div>
        </Reveal>
        <div className="kl-coat-body">
          <h3>Ceramic coating 9H</h3>
          <p className="kl-coat-for">Three years of gloss that water, dust and bird droppings slide off.</p>
          <p className="kl-price kl-price-big">
            <span className="kl-price-rm">RM</span>
            <Roll value={money(COATING.price[size])} />
          </p>
          <p className="kl-when">
            {chosen.name}, ready in{" "}
            <span key={COATING.time[size]} className="kl-swap">
              {COATING.time[size]}
            </span>
          </p>
          <ul className="kl-list">
            {COATING.includes.map((line) => (
              <li key={line}>{line}</li>
            ))}
          </ul>
          <a className="kl-btn kl-btn-amber" href="#book" data-demo="On a real site this opens WhatsApp with the coating package and your car size filled in.">
            Book a coating
          </a>
        </div>
      </article>

      <div className="kl-tiers">
        {OTHERS.map((tier) => (
          <article key={tier.id} className="kl-tier">
            <h3>{tier.name}</h3>
            <p className="kl-price">
              <span className="kl-price-rm">RM</span>
              <Roll value={money(tier.price[size])} />
            </p>
            <p className="kl-when">
              {chosen.name}, ready in{" "}
              <span key={tier.time[size]} className="kl-swap">
                {tier.time[size]}
              </span>
            </p>
            <p className="kl-tier-note">{tier.note}</p>
            <a className="kl-btn kl-btn-ghost" href="#book" data-demo={`On a real site this opens WhatsApp with "${tier.name}" and your car size filled in.`}>
              {tier.action}
            </a>
          </article>
        ))}
      </div>
    </>
  );
}
