"use client";

import { useEffect, useRef } from "react";
import { prefersReducedMotion, useScrollProgress } from "@/components/websites/motion";

export type Frame = { src: string; alt: string; word: string; note: string };

/**
 * The lookbook scrolls sideways: the section is tall, its inside stays pinned, and scrolling down slides the
 * strip of photos across. Each photo hangs a few degrees off and straightens as it passes the middle of
 * the screen, while the word under it stretches from condensed to wide.
 *
 * Without JavaScript, or when motion is turned down, the stylesheet leaves it as a strip you swipe.
 */
export function Lookbook({ frames }: { frames: Frame[] }) {
  const root = useRef<HTMLElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const layout = useRef<{ width: number; view: number; centres: number[]; items: HTMLElement[] } | null>(null);
  const progress = useRef(0);

  const place = (p: number) => {
    const el = track.current;
    const m = layout.current;
    if (!el || !m) return;
    // Hold still for a moment at each end, so the first and last screens are seen composed.
    const travel = Math.max(0, Math.min(1, (p - 0.05) / 0.9));
    const shift = travel * Math.min(0, m.view - m.width);
    el.style.transform = `translate3d(${shift.toFixed(1)}px, 0, 0)`;
    m.items.forEach((item, i) => {
      const off = Math.max(-1, Math.min(1, (m.centres[i] + shift - m.view / 2) / (m.view * 0.7)));
      item.style.setProperty("--d", off.toFixed(3));
      item.style.setProperty("--a", Math.abs(off).toFixed(3));
    });
  };

  useEffect(() => {
    const el = track.current;
    if (!el || prefersReducedMotion()) return;
    const measure = () => {
      const items = Array.from(el.querySelectorAll<HTMLElement>("[data-frame]"));
      layout.current = {
        width: el.scrollWidth,
        view: document.documentElement.clientWidth,
        centres: items.map((item) => item.offsetLeft + item.offsetWidth / 2),
        items,
      };
      place(progress.current);
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    window.addEventListener("resize", measure);
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", measure);
    };
  }, []);

  useScrollProgress(root, {
    range: "contain",
    smooth: 0.1,
    onProgress: (p) => {
      progress.current = p;
      place(p);
    },
  });

  return (
    <section ref={root} id="lookbook" className="sg-look" aria-labelledby="sg-look-title">
      <div className="sg-look-pin">
        <div ref={track} className="sg-look-track">
          <div className="sg-look-intro">
            <h2 id="sg-look-title" className="sg-h2">
              Lookbook
            </h2>
            <p>Two nights around Kuala Lumpur with a point-and-shoot, the flash on and the camera held a little crooked. Keep scrolling: it runs sideways.</p>
          </div>
          {frames.map((frame) => (
            <figure key={frame.src} className="sg-frame" data-frame="">
              <div className="sg-frame-tilt">
                {/* Not lazy: these sit far off to the side until scrolled across, and would arrive as empty frames. */}
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={frame.src} alt={frame.alt} width={1000} height={1500} fetchPriority="low" decoding="async" draggable={false} />
              </div>
              <figcaption>
                <strong className="sg-frame-word">{frame.word}</strong>
                <span>{frame.note}</span>
              </figcaption>
            </figure>
          ))}
          <div className="sg-look-end">
            <p>Everything in these photos is in Drop 07.</p>
            <a className="sg-btn sg-btn-yellow" href="#drop">
              Back to the drop
            </a>
          </div>
        </div>
        <div className="sg-look-bar" aria-hidden="true">
          <span />
        </div>
      </div>
    </section>
  );
}
