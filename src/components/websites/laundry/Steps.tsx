"use client";

import { useRef, useState, type CSSProperties } from "react";
import { useScrollProgress } from "@/components/websites/motion";
import { Roll } from "@/components/websites/parts";

/**
 * How it works. The section is tall and its stage stays pinned: scrolling moves the camera through
 * one photograph of the shop, from the washers to the dryers to the folding bench, while the fine
 * ring around it counts the minutes off an hour.
 */

const STEPS = [
  {
    name: "Masuk & bayar",
    english: "Load and pay",
    meta: "RM 5 for 14 kg, RM 9 for 22 kg",
    text: "Pick any free machine, load it and shut the door. Pay on the machine by card or QR: no tokens, no coins. Detergent and softener go in by themselves.",
    // Where the camera looks in the photo (x, y from 0 to 1) and how far it is zoomed in.
    look: [0.2, 0.62, 1.55],
  },
  {
    name: "Cuci",
    english: "Wash",
    meta: "30 minutes",
    text: "Cold, warm or hot. The door locks, the timer starts, and the board on this site counts your machine down while you go for teh tarik.",
    look: [0.43, 0.57, 1.8],
  },
  {
    name: "Kering",
    english: "Dry",
    meta: "25 minutes, RM 5",
    text: "Carry it across to a dryer. One round does a normal load. Thick towels and a toto like a second round.",
    look: [0.76, 0.48, 1.9],
  },
  {
    name: "Lipat",
    english: "Fold",
    meta: "Tables, baskets and trolleys are free",
    text: "Folding tables run down the middle of every outlet. Fold it warm, stack it in the basket, and you are done. Siap.",
    look: [0.8, 0.72, 1.6],
  },
];

const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const TICKS = Array.from({ length: 60 }, (_, i) => i);

export function Steps() {
  const ref = useRef<HTMLElement>(null);
  const [step, setStep] = useState(0);
  const [minutes, setMinutes] = useState(0);

  useScrollProgress(ref, {
    range: "contain",
    smooth: 0.12,
    cssVar: null,
    onProgress: (p, el) => {
      const at = Math.min(STEPS.length - 0.0001, p * STEPS.length);
      const i = Math.floor(at);
      const f = at - i;
      const next = Math.min(i + 1, STEPS.length - 1);
      // The camera rests on a step for the first part of its share of the scroll, then travels to the next.
      const travel = ease(Math.max(0, (f - 0.45) / 0.55));
      const [x, y, zoom] = [0, 1, 2].map((k) => mix(STEPS[i].look[k], STEPS[next].look[k], travel));
      // Keep the photo covering the frame: it is one and a half times as wide as it is tall.
      const tx = Math.min(0, Math.max(66.667 - 100 * zoom, 33.333 - 100 * x * zoom));
      const ty = Math.min(0, Math.max(100 - 100 * zoom, 50 - 100 * y * zoom));
      const run = Math.min(1, f / 0.8);
      const mins = i === 0 ? 0 : i === 1 ? 30 * run : i === 2 ? 30 + 25 * run : 55;
      el.style.setProperty("--tx", `${tx.toFixed(3)}%`);
      el.style.setProperty("--ty", `${ty.toFixed(3)}%`);
      el.style.setProperty("--zoom", zoom.toFixed(4));
      el.style.setProperty("--clock", (mins / 60).toFixed(4));
      setStep(i);
      setMinutes(Math.round(mins));
    },
  });

  return (
    <section ref={ref} id="cara" className="ps-how" data-step={step} aria-labelledby="ps-how-title">
      <div className="ps-how-pin">
        <div className="ps-how-dial">
          <div className="ps-how-lens">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/websites/laundry/kedai.webp"
              alt="Inside a Pusing outlet: a row of steel washers, stacked dryers at the back and a folding bench"
              width={1536}
              height={1024}
              loading="lazy"
              decoding="async"
              draggable={false}
            />
          </div>
          <svg className="ps-how-ring" viewBox="0 0 400 400" aria-hidden="true">
            {TICKS.map((m) => (
              <line key={m} className={m % 15 === 0 ? "ps-tick-major" : m % 5 === 0 ? "ps-tick-mid" : undefined} x1="200" y1="6" x2="200" y2={m % 15 === 0 ? 20 : m % 5 === 0 ? 15 : 12} transform={`rotate(${m * 6} 200 200)`} />
            ))}
            <circle className="ps-ring-track" cx="200" cy="200" r="171" />
            <circle className="ps-ring-clock" cx="200" cy="200" r="171" pathLength="1" transform="rotate(-90 200 200)" />
          </svg>
          <p className="ps-how-read">
            <Roll value={String(minutes).padStart(2, "0")} />
            <span>of 55 minutes</span>
          </p>
        </div>

        <div className="ps-how-copy">
          <h2 id="ps-how-title" className="ps-h2">
            Cara guna
          </h2>
          <p className="ps-how-lead">How it works: four steps, 55 minutes from door to door.</p>
          <ol className="ps-steps">
            {STEPS.map((s, i) => (
              <li key={s.name} data-on={i === step || undefined} style={{ "--i": i } as CSSProperties}>
                <h3>
                  <span className="ps-step-n">{i + 1}</span>
                  <span className="ps-step-name">{s.name}</span>
                  <span className="ps-step-en">{s.english}</span>
                </h3>
                <div className="ps-step-more">
                  <div>
                    <p>{s.text}</p>
                    <p className="ps-step-meta">{s.meta}</p>
                  </div>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
