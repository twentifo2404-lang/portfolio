"use client";

import { useRef, useState, type ReactNode } from "react";
import { useScrollProgress } from "@/components/websites/motion";
import { Photo } from "@/components/websites/parts";

/**
 * The top of the Kilat page: one car, washed by scrolling. The section is tall and its stage stays pinned.
 * Three photographs are stacked: the car as it arrived (the finished photo, dulled and dusty), the car under foam,
 * and the car finished. Scroll progress is written to `--p`, and the stylesheet turns that into two soft wipes:
 * the foam photo comes across from the left, then the finished photo comes down from the top like rinse water.
 * At the end the lights come up and one reflection travels along the paint.
 */

const IMG = "/websites/detailing";

const STAGES = [
  { word: "Kotor.", line: "Six months of dust, water spots and swirl marks. Scroll to wash it off." },
  { word: "Cuci.", line: "Snow foam first. Then two buckets, one mitt and no shortcuts." },
  { word: "Kilat.", line: "Kilat macam baru keluar kilang. It shines like it just left the factory." },
];

export function Wash({ children }: { children?: ReactNode }) {
  const ref = useRef<HTMLElement>(null);
  const [stage, setStage] = useState(0);

  useScrollProgress(ref, {
    range: "contain",
    smooth: 0.12,
    // The word changes as the foam crosses the middle, and again once the rinse has reached the floor.
    onProgress: (p) => setStage(p < 0.22 ? 0 : p < 0.72 ? 1 : 2),
  });

  return (
    <section ref={ref} className="kl-wash" data-stage={stage} aria-labelledby="kl-top">
      <div className="kl-pin">
        <div className="kl-layer kl-dirty" aria-hidden="true">
          <div className="kl-shot kl-shot-car">
            <Photo src={`${IMG}/hero.webp`} alt="" width={1536} height={1024} eager />
            <div className="kl-film" />
            <div className="kl-dust" />
          </div>
        </div>

        {/* Each wipe is a window that slides across with a soft leading edge, while the photo inside it stays put. */}
        <div className="kl-wipe kl-wipe-x" aria-hidden="true">
          <div className="kl-wipe-in">
            <div className="kl-shot kl-shot-side">
              <Photo src={`${IMG}/foam.webp`} alt="" width={1536} height={1024} eager />
            </div>
          </div>
        </div>

        <div className="kl-wipe kl-wipe-y">
          <div className="kl-wipe-in">
            <div className="kl-shot kl-shot-car">
              <Photo
                src={`${IMG}/hero.webp`}
                alt="A dark blue sedan in a black studio, the ceiling light strips reflected along its bonnet and roof"
                width={1536}
                height={1024}
                eager
              />
              <span className="kl-eye kl-eye-near" aria-hidden="true" />
              <span className="kl-eye kl-eye-far" aria-hidden="true" />
              {/* The pass of light at the end. It is cut to the outline of the car, so it reads as a reflection in the paint. */}
              <span className="kl-gleam" aria-hidden="true">
                <span className="kl-beam" />
              </span>
            </div>
          </div>
        </div>

        <div className="kl-scrim" aria-hidden="true" />

        {children}

        <div className="kl-title">
          <h1 id="kl-top" className="kl-h1">
            <span className="sx-sr">Kilat: car detailing and ceramic coating in Shah Alam. </span>
            <span className="kl-words" aria-hidden="true">
              {STAGES.map((s, i) => (
                <span key={s.word} data-at={i === stage ? "on" : i < stage ? "past" : "next"}>
                  {s.word}
                </span>
              ))}
            </span>
          </h1>
          <p className="kl-lines">
            {STAGES.map((s, i) => (
              <span key={s.word} data-at={i === stage ? "on" : i < stage ? "past" : "next"} aria-hidden={i !== stage}>
                {s.line}
              </span>
            ))}
          </p>
          <div className="kl-go">
            <a className="kl-btn kl-btn-amber" href="#book">
              Book a slot
            </a>
            <a className="kl-btn kl-btn-ghost" href="#packages">
              See packages
            </a>
          </div>
        </div>

        <ol className="kl-steps" aria-hidden="true">
          {STAGES.map((s, i) => (
            <li key={s.word} data-on={i <= stage || undefined}>
              <span className="kl-steps-track">
                <span className="kl-steps-fill" />
              </span>
              {s.word.replace(".", "")}
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
