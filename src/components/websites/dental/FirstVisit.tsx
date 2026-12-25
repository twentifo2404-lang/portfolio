"use client";

import { useRef, useState, type CSSProperties } from "react";
import { photos, type PhotoName } from "@/components/websites/dental/photos";
import { Reveal, useScrollProgress } from "@/components/websites/motion";
import { Photo } from "@/components/websites/parts";

export type Step = {
  /** Minutes after walking in. */
  at: number;
  name: string;
  gloss: string;
  text: string;
  shot: PhotoName;
  alt: string;
  /** What the crop keeps: where in the photograph to look when its place is tall and narrow, and when it is not. */
  tall: string;
  wide: string;
};

/**
 * A first visit, drawn to scale: each step takes as much of the row (or, on a narrow screen, of the column) as it takes of
 * the forty minutes. The ruler along it is marked in minutes, and a needle runs along the ruler as the page scrolls.
 */
export function FirstVisit({ steps, ends }: { steps: Step[]; ends: number }) {
  const list = useRef<HTMLOListElement>(null);
  const [minute, setMinute] = useState(0);
  const long = (i: number) => (steps[i + 1]?.at ?? ends) - steps[i].at;
  const active = Math.max(0, steps.findLastIndex((step) => step.at <= minute));

  useScrollProgress(list, {
    cssVar: null,
    onProgress: (_, el) => {
      const items = Array.from(el.children, (item) => item.getBoundingClientRect());
      const height = window.innerHeight;
      let now: number;
      if (items[0].top === items[items.length - 1].top) {
        // Side by side: the needle crosses the row while the row climbs from the bottom of the screen to near the top.
        now = ((height * 0.82 - items[0].top) / (height * 0.58)) * ends;
      } else {
        // One under another: the needle keeps to a line a little below the middle of the screen.
        const line = height * 0.6;
        const i = Math.max(0, items.findLastIndex((box) => box.top <= line));
        now = steps[i].at + ((line - items[i].top) / items[i].height) * long(i);
      }
      now = Math.min(ends, Math.max(0, now));
      el.style.setProperty("--m", now.toFixed(2));
      setMinute(Math.floor(now));
    },
  });

  return (
    <ol ref={list} className="gr-steps" style={{ "--m": 0, "--columns": steps.map((_, i) => `minmax(0, ${long(i)}fr)`).join(" ") } as CSSProperties}>
      {steps.map((step, i) => (
        <li key={step.name} data-on={i === active || undefined} style={{ "--from": step.at, "--long": long(i), "--i": i, "--tall": step.tall, "--wide": step.wide } as CSSProperties}>
          <div className="gr-rule" aria-hidden="true">
            <span className="gr-rule-at">{step.at}</span>
            <span className="gr-rule-line" />
            <span className="gr-rule-needle">{minute === step.at || minute === ends ? "" : minute}</span>
            {i === steps.length - 1 && <span className="gr-rule-end">{ends}</span>}
          </div>
          <Reveal className="gr-shot">
            <Photo src={photos[step.shot].src} alt={step.alt} width={photos[step.shot].width} height={photos[step.shot].height} />
          </Reveal>
          <div className="gr-step">
            <h3>
              {step.name}
              <span>{step.gloss}</span>
            </h3>
            <p>{step.text}</p>
          </div>
        </li>
      ))}
    </ol>
  );
}
