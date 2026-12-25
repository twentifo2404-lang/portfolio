"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import { createSpring, prefersReducedMotion, Reveal, useInView } from "@/components/websites/motion";
import { Photo, Roll } from "@/components/websites/parts";

/**
 * Paint correction, before and after: two photographs of one bonnet, taken from the same spot under the same lamp.
 * One is the car as it came in (swirl marks, water spots, haze), the other is the finished job. The first lies over
 * the second and is cut off at the divider. A gloss meter beside it reads higher the more corrected paint is showing.
 */

const IMG = "/websites/detailing";
const GLOSS_BEFORE = 62;
const GLOSS_AFTER = 96;

/** Meter geometry: a half dial from 50 to 100 gloss units, centred at (120, 126) with radius 100, graduated in ones. */
const CX = 120;
const CY = 126;
const dialAngle = (gu: number) => -90 + ((gu - 50) / 50) * 180;
const dialPoint = (gu: number, radius: number) => {
  const a = ((dialAngle(gu) - 90) * Math.PI) / 180;
  return { x: (CX + Math.cos(a) * radius).toFixed(2), y: (CY + Math.sin(a) * radius).toFixed(2) };
};
const TICKS = Array.from({ length: 51 }, (_, i) => {
  const gu = 50 + i;
  const rank = gu % 10 === 0 ? "ten" : gu % 5 === 0 ? "five" : "one";
  return { gu, rank, from: dialPoint(gu, rank === "ten" ? 89 : rank === "five" ? 93 : 96), to: dialPoint(gu, 100), label: dialPoint(gu, 79) };
});
const arc = (from: number, to: number, radius: number) => {
  const a = dialPoint(from, radius);
  const b = dialPoint(to, radius);
  return `M${a.x} ${a.y}A${radius} ${radius} 0 0 1 ${b.x} ${b.y}`;
};

const glossAt = (x: number) => GLOSS_BEFORE + (1 - x / 100) * (GLOSS_AFTER - GLOSS_BEFORE);

export function Correction() {
  const box = useRef<HTMLDivElement>(null);
  const needle = useRef<SVGGElement>(null);
  const [position, setPosition] = useState(50);
  const [dragging, setDragging] = useState(false);
  const control = useRef<{ moveTo: (x: number) => void; nudge: () => void } | null>(null);
  const nudged = useRef(false);
  const inView = useInView(box, "0px 0px -30% 0px");

  useEffect(() => {
    const el = box.current;
    const hand = needle.current;
    if (!el || !hand) return;

    // The needle is on its own spring, so it swings and settles a moment after the divider stops.
    const dial = createSpring((gu) => { hand.style.transform = `rotate(${dialAngle(gu).toFixed(2)}deg)`; }, { stiffness: 90, damping: 9 });
    dial.jump(glossAt(50));

    let x = 50;
    const place = (next: number) => {
      x = Math.max(0, Math.min(100, next));
      el.style.setProperty("--x", x.toFixed(2));
      dial.set(glossAt(x));
      setPosition(Math.round(x));
    };
    // Used only for the little demonstration when the panel first scrolls into view.
    const glide = createSpring(place, { stiffness: 110, damping: 16 });

    let timers: number[] = [];
    let held = false;
    const stopNudge = () => {
      timers.forEach((t) => window.clearTimeout(t));
      timers = [];
      glide.stop();
    };

    const fromPointer = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      place(((e.clientX - r.left) / r.width) * 100);
    };
    const down = (e: PointerEvent) => {
      // One finger at a time, and leave the keyboard control to the browser.
      if (held || e.button > 0 || (e.target as Element).closest("input")) return;
      held = true;
      stopNudge();
      el.setPointerCapture(e.pointerId);
      setDragging(true);
      fromPointer(e);
    };
    const move = (e: PointerEvent) => {
      if (held) fromPointer(e);
    };
    const up = () => {
      held = false;
      setDragging(false);
    };
    el.addEventListener("pointerdown", down);
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerup", up);
    el.addEventListener("pointercancel", up);

    control.current = {
      moveTo: (next) => {
        stopNudge();
        place(next);
      },
      nudge: () => {
        glide.jump(x);
        glide.set(30);
        timers = [window.setTimeout(() => glide.set(66), 520), window.setTimeout(() => glide.set(50), 1080)];
      },
    };

    return () => {
      el.removeEventListener("pointerdown", down);
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerup", up);
      el.removeEventListener("pointercancel", up);
      stopNudge();
      dial.stop();
      control.current = null;
    };
  }, []);

  // Slide the divider back and forth once, the first time it is seen, to show that it moves.
  useEffect(() => {
    if (!inView || nudged.current) return;
    nudged.current = true;
    if (prefersReducedMotion()) return;
    const id = window.setTimeout(() => control.current?.nudge(), 900);
    return () => window.clearTimeout(id);
  }, [inView]);

  const gloss = Math.round(glossAt(position));

  return (
    <div className="kl-fix">
      <Reveal className="kl-unveil">
        <div ref={box} className="kl-ba" data-drag={dragging || undefined} style={{ "--x": 50 } as CSSProperties}>
          <div className="kl-ba-pane">
            <Photo
              src={`${IMG}/after.webp`}
              alt="One car bonnet, photographed twice from the same spot. Before: dull paint covered in swirl marks, water spots and fine scratches. After: deep black paint that mirrors the ceiling lights as clean lines."
              width={1536}
              height={1024}
            />
          </div>
          <div className="kl-ba-after" aria-hidden="true">
            <span className="kl-ba-tag">After</span>
          </div>

          <div className="kl-ba-before" aria-hidden="true">
            <div className="kl-ba-pane">
              <Photo src={`${IMG}/before.webp`} alt="" width={1536} height={1024} />
            </div>
            <span className="kl-ba-tag">Before</span>
          </div>

          <div className="kl-ba-handle" aria-hidden="true">
            <span className="kl-ba-knob">
              <svg width="18" height="10" viewBox="0 0 18 10" fill="none">
                <path d="M5 1 1 5l4 4M13 1l4 4-4 4" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </span>
          </div>

          <input
            className="kl-ba-range sx-sr"
            type="range"
            min={0}
            max={100}
            step={2}
            value={position}
            onChange={(e) => control.current?.moveTo(Number(e.target.value))}
            aria-label="Divider between before and after. Move left to see more corrected paint."
            aria-valuetext={`${position}% before, ${100 - position}% after`}
          />
        </div>
      </Reveal>

      <div className="kl-meter">
        <svg className="kl-dial" viewBox="0 0 240 136" role="img" aria-label={`Gloss meter reading ${gloss} gloss units`}>
          <path className="kl-dial-track" d={arc(50, 100, 100)} />
          <path className="kl-dial-gain" d={arc(GLOSS_BEFORE, GLOSS_AFTER, 104)} />
          {TICKS.map((t) => (
            <line key={t.gu} className="kl-dial-tick" data-rank={t.rank} x1={t.from.x} y1={t.from.y} x2={t.to.x} y2={t.to.y} />
          ))}
          {TICKS.filter((t) => t.rank === "ten").map((t) => (
            <text key={t.gu} className="kl-dial-num" x={t.label.x} y={t.label.y} textAnchor="middle" dominantBaseline="middle">
              {t.gu}
            </text>
          ))}
          <g ref={needle} className="kl-dial-needle">
            <line x1={CX} y1={CY + 12} x2={CX} y2={CY - 95} />
            <circle cx={CX} cy={CY} r="2.4" />
          </g>
        </svg>
        <div className="kl-meter-read">
          <p className="kl-meter-value">
            <Roll value={String(gloss)} />
            <span>GU</span>
          </p>
          <p className="kl-meter-note">Gloss units at 60°, read off the panel as you drag. Paint leaves the factory at about 90.</p>
        </div>
        <dl className="kl-facts">
          <div>
            <dt>Before</dt>
            <dd>{GLOSS_BEFORE} GU, swirls and haze</dd>
          </div>
          <div>
            <dt>After</dt>
            <dd>{GLOSS_AFTER} GU, a clean reflection</dd>
          </div>
          <div>
            <dt>Clear coat removed</dt>
            <dd>2 to 4 microns</dd>
          </div>
          <div>
            <dt>Time on a sedan</dt>
            <dd>about 8 hours</dd>
          </div>
        </dl>
      </div>
    </div>
  );
}
