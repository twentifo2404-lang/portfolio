"use client";

import { useEffect, useRef } from "react";

/**
 * A figure that counts up to its value the first time it is seen: "RM15,000" runs from RM0. Words with no number in
 * them, and every figure where less motion is asked for, simply stand at their value. A screen reader is given the
 * value once, not the count.
 */
export function CountUp({ value }: { value: string }) {
  const shown = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const node = shown.current;
    const figure = value.match(/\d[\d,]*(?:\.\d+)?/);
    if (!node || !figure || figure.index === undefined || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const end = Number(figure[0].replace(/,/g, ""));
    const places = (figure[0].split(".")[1] ?? "").length;
    const before = value.slice(0, figure.index);
    const after = value.slice(figure.index + figure[0].length);
    const show = (n: number) => {
      node.textContent = before + n.toLocaleString("en-US", { minimumFractionDigits: places, maximumFractionDigits: places }) + after;
    };

    let frame = 0;
    const watch = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        watch.disconnect();
        const start = performance.now();
        const tick = (now: number) => {
          // A frame's own time can be a moment earlier than the time read just before it was asked for.
          const t = Math.min(1, Math.max(0, (now - start) / 1100));
          // Quick at first, then easing into the last digits.
          show(end * (1 - (1 - t) ** 4));
          if (t < 1) frame = requestAnimationFrame(tick);
          else node.textContent = value;
        };
        show(0);
        frame = requestAnimationFrame(tick);
      },
      { threshold: 0.6 },
    );
    watch.observe(node);
    return () => {
      watch.disconnect();
      cancelAnimationFrame(frame);
      node.textContent = value;
    };
  }, [value]);

  return (
    <>
      <span className="sr-only">{value}</span>
      <span ref={shown} aria-hidden="true" className="tabular-nums">
        {value}
      </span>
    </>
  );
}
