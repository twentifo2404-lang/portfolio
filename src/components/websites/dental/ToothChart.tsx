"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import { FRAME, REACH, outlines } from "@/components/websites/dental/outlines";
import { photos } from "@/components/websites/dental/photos";
import { from, kinds, starters, teeth, type Fix, type Kind } from "@/components/websites/dental/teeth";
import { useUrgent } from "@/components/websites/dental/Urgency";

/** How long the pointer has to rest on a tooth before it counts, so that crossing the jaw on the way to the panel does not. */
const REST = 55;

/** The panel's cards: one for each kind of tooth, and one for before any is chosen. */
const cards: { id: string; about: string; fixes: Fix[] }[] = [
  { id: "none", about: "Not sure which one it is? Most people start with one of these three.", fixes: starters },
  ...kinds.map(({ id, about, fixes }) => ({ id, about, fixes })),
];

const book = (kind: Kind, fdi: number) => `On a real site this opens the booking form with "${kind.name}, tooth ${fdi}" already filled in.`;

/**
 * The tooth chart: a photograph of a study model of a lower jaw, with every tooth a target.
 *
 * Resting the pointer on a tooth rings it and fills the panel, and it stays until another is pointed at. A click, a tap or
 * the arrow keys (the teeth are one group of radio buttons) choose it for good: pointing elsewhere then only previews.
 * The number and name are read out in the open middle of the jaw too, so on a phone the model answers on its own.
 */
export function ToothChart() {
  const [chosen, setChosen] = useState<number | null>(null);
  const [pointed, setPointed] = useState<number | null>(null);
  // On arrival a ring runs once round the jaw, to show that the teeth can be picked. Any touch ends it.
  const [tour, setTour] = useState(true);
  const rest = useRef(0);
  // While "Sakit sekarang?" is on, a narrow screen shows the three steps where the jaw was, so the panel cannot point at it.
  const urgent = useUrgent();

  useEffect(() => () => window.clearTimeout(rest.current), []);

  const shown = teeth.find((tooth) => tooth.fdi === (pointed ?? chosen)) ?? null;
  const kept = teeth.find((tooth) => tooth.fdi === chosen) ?? null;

  const point = (fdi: number) => {
    window.clearTimeout(rest.current);
    rest.current = window.setTimeout(() => {
      setPointed(fdi);
      setTour(false);
    }, REST);
  };
  const leave = () => {
    window.clearTimeout(rest.current);
    if (chosen !== null) setPointed(null);
  };
  const choose = (fdi: number) => {
    window.clearTimeout(rest.current);
    setChosen(fdi);
    setPointed(null);
    setTour(false);
  };
  const clear = () => {
    window.clearTimeout(rest.current);
    setChosen(null);
    setPointed(null);
  };

  return (
    <>
      <div className="gr-chart" id="chart">
        <div className="gr-tile" data-tour={tour || undefined} data-shown={shown ? "" : undefined} onPointerLeave={leave}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            className="gr-arch"
            src={photos.arch.src}
            width={photos.arch.width}
            height={photos.arch.height}
            alt="A white plaster model of a lower jaw seen from above: sixteen teeth in a horseshoe, front teeth at the top"
            fetchPriority="high"
            decoding="async"
            draggable={false}
          />

          <fieldset
            className="gr-teeth"
            style={{ "--reach-x": `${-REACH.x}%`, "--reach-y": `${-REACH.y}%` } as CSSProperties}
            onKeyDown={(event) => {
              if (event.key === "Escape") clear();
            }}
          >
            <legend className="sx-sr">Which tooth hurts? The arrow keys move round the lower jaw, from your left to your right.</legend>
            {teeth.map((tooth, k) => {
              const { ring, hit, box, no, lead } = outlines[tooth.fdi];
              return (
                <label
                  key={tooth.fdi}
                  className="gr-tooth"
                  data-on={chosen === tooth.fdi || undefined}
                  data-shown={shown?.fdi === tooth.fdi || undefined}
                  style={{ "--k": k } as CSSProperties}
                >
                  <input
                    type="radio"
                    name="gr-tooth"
                    value={tooth.fdi}
                    checked={chosen === tooth.fdi}
                    onChange={() => choose(tooth.fdi)}
                    // Arriving with the Tab key lands on a tooth without choosing it: show what it is, like pointing does.
                    onFocus={(event) => {
                      if (chosen === null && event.target.matches(":focus-visible")) point(tooth.fdi);
                    }}
                    style={{ left: `${box[0]}%`, top: `${box[1]}%`, width: `${box[2]}%`, height: `${box[3]}%` }}
                  />
                  <span className="sx-sr">
                    {tooth.kind.name}, lower {tooth.side}, tooth {tooth.fdi}
                  </span>
                  <span
                    className="gr-hit"
                    style={{ clipPath: `polygon(${hit})` }}
                    onPointerEnter={(event) => {
                      if (event.pointerType !== "touch") point(tooth.fdi);
                    }}
                  />
                  <svg className="gr-marks" viewBox={`0 0 ${FRAME.width} ${FRAME.height}`} aria-hidden="true">
                    <path className="gr-ring" d={ring} pathLength={1} onAnimationEnd={k === teeth.length - 1 ? () => setTour(false) : undefined} />
                    <line className="gr-lead" x1={lead[0]} y1={lead[1]} x2={lead[2]} y2={lead[3]} />
                  </svg>
                  <span className="gr-no" style={{ left: `${no[0]}%`, top: `${no[1]}%` }} aria-hidden="true">
                    {tooth.fdi}
                  </span>
                </label>
              );
            })}
          </fieldset>

          <div className="gr-read" aria-hidden="true">
            {shown ? (
              <div key={shown.fdi} className="gr-swap">
                <p className="gr-read-no">{shown.fdi}</p>
                <p className="gr-read-name">{shown.kind.name}</p>
                <p className="gr-read-malay">{shown.kind.malay}</p>
                <p className="gr-read-from">from RM {from(shown.kind)}</p>
              </div>
            ) : (
              <div key="none" className="gr-swap">
                <p className="gr-read-name">Rahang bawah</p>
                <p className="gr-read-malay">Your lower jaw, seen from above</p>
              </div>
            )}
          </div>

          <p className="gr-side" data-side="left" aria-hidden="true">
            Your left
          </p>
          <p className="gr-side" data-side="right" aria-hidden="true">
            Your right
          </p>
        </div>
      </div>

      <section className="gr-panel" aria-label="What that tooth usually needs">
        <p className="sx-sr" role="status">
          {kept ? `${kept.kind.name}, lower ${kept.side}, tooth ${kept.fdi}. Three usual fixes and their prices follow.` : ""}
        </p>

        <div className="gr-panel-head">
          {shown ? (
            <div key={shown.fdi} className="gr-swap">
              <h2 className="gr-panel-title">
                {shown.kind.name} <span>{shown.fdi}</span>
              </h2>
              <p className="gr-panel-sub">
                {shown.kind.malay}, lower {shown.side}. In the upper jaw it is {shown.upper}, same prices.
              </p>
            </div>
          ) : (
            <div key={urgent ? "urgent" : "none"} className="gr-swap">
              <h2 className="gr-panel-title">{urgent ? "Harga hari ini." : "Tunjuk gigi yang sakit."}</h2>
              <p className="gr-panel-sub">
                {urgent
                  ? "Today it is the toothache visit. Turn the switch off for the tooth chart."
                  : "Point at the tooth that hurts, or walk round the jaw with the arrow keys."}
              </p>
            </div>
          )}
        </div>

        {/* Every card is in the same place, so the panel is as tall as its longest one and nothing moves when they change. */}
        <div className="gr-cards">
          {cards.map((card) => {
            const on = card.id === (shown ? shown.kind.id : "none");
            return (
              <div key={card.id} className="gr-card" data-on={on || undefined}>
                <p className="gr-card-about">{card.about}</p>
                <ul>
                  {card.fixes.map((fix) => (
                    <li key={fix.name} className="gr-fix">
                      <h3>{fix.name}</h3>
                      <p className="gr-fix-price">
                        <span>RM</span> {fix.price}
                      </p>
                      <p className="gr-fix-when">{fix.when}</p>
                      <p className="gr-fix-time">
                        {fix.visits}, {fix.time}
                      </p>
                    </li>
                  ))}
                </ul>
              </div>
            );
          })}
        </div>

        <div className="gr-panel-foot">
          <a
            className="gr-btn"
            href="#visit"
            data-demo={
              shown
                ? book(shown.kind, shown.fdi)
                : urgent
                  ? "On a real site this opens the booking form for a same-day toothache visit, RM 60."
                  : "On a real site this opens the booking form for a check-up with X-ray, RM 90."
            }
          >
            {shown ? "Book for this tooth" : urgent ? "Book a toothache visit" : "Book a check-up"}
          </a>
          {shown && (
            <button type="button" className="gr-link" onClick={clear}>
              Start again
            </button>
          )}
        </div>
      </section>
    </>
  );
}
