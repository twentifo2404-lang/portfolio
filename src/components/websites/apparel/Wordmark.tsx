"use client";

import { useEffect, useRef, type CSSProperties } from "react";
import { createSpring, prefersReducedMotion, useInView, useScrollVelocity } from "@/components/websites/motion";

/**
 * The SENGET wordmark, set in a variable font whose letters slowly change width: a quiet wave when left
 * alone, and with a mouse the letters under the pointer widen while the others narrow to make room.
 * The widths always add up to the same total, so the word itself never changes length.
 * Scrolling fast makes the whole word lean a little further over, and it settles back when you stop.
 */
export function Wordmark({
  word = "SENGET",
  label,
  rise = false,
  className,
}: {
  word?: string;
  /** What a screen reader hears in place of the six separate letters. */
  label: string;
  /** Let the letters rise out of a mask when the page loads. */
  rise?: boolean;
  className?: string;
}) {
  const root = useRef<HTMLSpanElement>(null);
  const inView = useInView(root, "120px");
  const lean = useRef<ReturnType<typeof createSpring> | null>(null);

  useEffect(() => {
    const el = root.current;
    if (!el || !inView || prefersReducedMotion()) return;
    const letters = Array.from(el.querySelectorAll<HTMLElement>("[data-letter]"));
    const n = letters.length;
    const widths = letters.map(() => 100);
    const shown = letters.map(() => 100);
    const raw = letters.map(() => 0);
    let pointer: number | null = null;
    let raf = 0;
    const born = performance.now();

    const move = (event: PointerEvent) => {
      const r = el.getBoundingClientRect();
      const near = event.clientY > r.top - r.height * 0.35 && event.clientY < r.bottom + r.height * 0.35;
      pointer = near ? Math.max(0, Math.min(1, (event.clientX - r.left) / r.width)) : null;
    };
    const leave = () => {
      pointer = null;
    };

    const frame = (now: number) => {
      const t = (now - born) / 1000;
      // The wave fades up after the letters have arrived, rather than starting at full swing.
      const wake = Math.max(0, Math.min(1, (t - (rise ? 1.4 : 0.2)) / 2));
      let mean = 0;
      for (let i = 0; i < n; i++) {
        raw[i] =
          pointer === null
            ? Math.sin(t * 0.85 - (i / n) * Math.PI * 2) * 26 * wake
            : 44 - Math.min(1, Math.abs(pointer - (i + 0.5) / n) * 2.4) * 84;
        mean += raw[i] / n;
      }
      for (let i = 0; i < n; i++) {
        widths[i] += (100 + raw[i] - mean - widths[i]) * 0.07;
        if (Math.abs(widths[i] - shown[i]) > 0.25) {
          shown[i] = widths[i];
          letters[i].style.fontVariationSettings = `"wdth" ${widths[i].toFixed(1)}`;
        }
      }
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);

    const spring = createSpring(
      (value) => {
        el.style.setProperty("--lean", `${value.toFixed(3)}deg`);
      },
      { stiffness: 90, damping: 14 },
    );
    lean.current = spring;

    const mouse = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    if (mouse) {
      window.addEventListener("pointermove", move, { passive: true });
      document.documentElement.addEventListener("pointerleave", leave);
    }
    return () => {
      cancelAnimationFrame(raf);
      spring.stop();
      lean.current = null;
      el.style.removeProperty("--lean");
      window.removeEventListener("pointermove", move);
      document.documentElement.removeEventListener("pointerleave", leave);
    };
  }, [inView, rise]);

  useScrollVelocity((v) => {
    lean.current?.set(Math.max(-3.5, Math.min(3.5, -v * 1.5)));
  });

  return (
    <span ref={root} className={`sg-wm${className ? ` ${className}` : ""}`} data-rise={rise || undefined}>
      <span className="sx-sr">{label}</span>
      <span aria-hidden="true" className="sg-wm-row">
        {Array.from(word).map((char, i) => (
          <span key={i} className="sg-wm-cell" style={{ "--i": i } as CSSProperties}>
            <span data-letter="" className="sg-wm-l">
              {char}
            </span>
          </span>
        ))}
      </span>
    </span>
  );
}
