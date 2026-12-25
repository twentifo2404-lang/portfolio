"use client";

import { useRef, useState } from "react";
import { useScrollProgress } from "@/components/websites/motion";
import { Roll } from "@/components/websites/parts";

/**
 * One batch of beans, told by scrolling. The section is tall and its stage stays pinned: five macro
 * photographs of the same tray dissolve into one another as the temperature climbs.
 */

const STAGES = [
  { name: "Mentah", english: "Green", temp: 24, text: "Liberica and Robusta from Johor arrive green, hard as gravel, smelling of cut grass." },
  { name: "Kuning", english: "Drying", temp: 150, text: "The water leaves first. The drum smells of hay, then of toast." },
  { name: "Rekah", english: "First crack", temp: 196, text: "The beans pop like popcorn. Most cafés tip them out around here." },
  { name: "Gelap", english: "Kopitiam dark", temp: 215, text: "We keep going. Smoke, oil on the surface, a bittersweet edge." },
  { name: "Salut", english: "The glaze", temp: 225, text: "Off the heat, a toss of sugar and margarine coats every bean. That is the kopitiam shine." },
];
const LAST = STAGES.length - 1;

const clamp = (v: number, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, v));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const smooth = (t: number) => t * t * (3 - 2 * t);

export function Roast({ images }: { images: string[] }) {
  const ref = useRef<HTMLElement>(null);
  const layers = useRef<(HTMLImageElement | null)[]>([]);
  const [stage, setStage] = useState(0);
  const [temp, setTemp] = useState(STAGES[0].temp);
  const [seconds, setSeconds] = useState(0);

  useScrollProgress(ref, {
    range: "contain",
    smooth: 0.12,
    onProgress: (p) => {
      // Each stage owns a fifth of the scroll. A photo holds, then dissolves into the next through the middle of the gap.
      const at = clamp(p * STAGES.length - 0.5, 0, LAST);
      const i = Math.min(LAST - 1, Math.floor(at));
      const t = at - i;
      const dissolve = smooth(clamp((t - 0.2) / 0.6));
      layers.current.forEach((img, k) => {
        if (img && k > 0) img.style.opacity = String(k <= i ? 1 : k === i + 1 ? dissolve : 0);
      });
      setStage(dissolve > 0.5 ? i + 1 : i);
      setTemp(Math.round(lerp(STAGES[i].temp, STAGES[i + 1].temp, t)));
      setSeconds(Math.round((p * 870) / 5) * 5);
    },
  });

  const clock = `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;

  return (
    <section ref={ref} id="sangai" tabIndex={-1} className="kp-roast" data-stage={stage} aria-labelledby="roast-title">
      <div className="kp-roast-pin">
        <div className="kp-roast-media" aria-hidden="true">
          {images.map((src, i) => (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              key={src}
              ref={(el) => {
                layers.current[i] = el;
              }}
              src={src}
              alt=""
              width={1536}
              height={1024}
              loading="lazy"
              decoding="async"
            />
          ))}
        </div>

        <div className="kp-roast-head">
          <h2 id="roast-title" className="kp-roast-title">
            Sangai sendiri
          </h2>
          <p>We roast our own, twice a week, in the back room. Scroll through one batch.</p>
        </div>

        <div className="kp-roast-read" aria-hidden="true">
          <p className="kp-roast-temp">
            <Roll value={String(temp)} />
            <span>°C</span>
          </p>
          <p className="kp-roast-time">
            <Roll value={clock} /> in the drum
          </p>
        </div>

        <div className="kp-roast-foot">
          <ol className="kp-roast-stages">
            {STAGES.map((s, i) => (
              <li key={s.name} data-on={i === stage || undefined}>
                <h3>
                  {s.name}
                  <span>{s.english}</span>
                </h3>
                <p>{s.text}</p>
              </li>
            ))}
          </ol>
          <div className="kp-roast-scale" aria-hidden="true">
            <div className="kp-roast-bar">
              <span className="kp-roast-fill" />
            </div>
            <ul>
              {STAGES.map((s, i) => (
                <li key={s.name} data-on={i <= stage || undefined}>
                  {s.name}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}
