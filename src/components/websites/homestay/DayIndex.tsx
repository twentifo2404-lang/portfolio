"use client";

import { useEffect, useRef, useState } from "react";
import { createSpring, prefersReducedMotion } from "@/components/websites/motion";

/**
 * The day as a list of hours. Each line is a link to that part of the page. With a mouse, pointing at a
 * line brings up its photograph under it, following the pointer on springs; on touch screens each line
 * carries a small photo instead.
 */

export type Hour = { href: string; time: string; iso: string; title: string; photo: string; look?: string };

export function DayIndex({ hours }: { hours: Hour[] }) {
  const root = useRef<HTMLOListElement>(null);
  const card = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState<string | null>(null);

  useEffect(() => {
    const el = root.current;
    const peek = card.current;
    if (!el || !peek || !window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;

    const still = prefersReducedMotion();
    let x = 0;
    let y = 0;
    let lean = 0;
    const draw = () => {
      peek.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) rotate(${lean.toFixed(2)}deg)`;
    };
    const sx = createSpring((v) => { lean = still ? 0 : Math.max(-5, Math.min(5, (v - x) * 0.5)); x = v; draw(); }, { stiffness: 150, damping: 22 });
    const sy = createSpring((v) => { y = v; draw(); }, { stiffness: 150, damping: 22 });
    let placed = false;

    const move = (e: PointerEvent) => {
      const row = (e.target as Element).closest<HTMLElement>("[data-hour]");
      setActive(row?.dataset.hour ?? null);
      const w = peek.offsetWidth;
      const h = peek.offsetHeight;
      // The photo follows the pointer sideways but sits just under the line being pointed at
      // (or just above it near the bottom of the screen), so it never covers that line's words.
      const line = (row ?? (e.target as Element)).getBoundingClientRect();
      const tx = Math.max(8, Math.min(window.innerWidth - w - 8, e.clientX - w * 0.3));
      const ty = line.bottom + 8 + h <= window.innerHeight - 8 ? line.bottom + 8 : Math.max(8, line.top - 8 - h);
      if (!placed || still) {
        placed = true;
        sx.jump(tx);
        sy.jump(ty);
      } else {
        sx.set(tx);
        sy.set(ty);
      }
    };
    const leave = () => {
      setActive(null);
      placed = false;
    };
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerleave", leave);
    return () => {
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerleave", leave);
      sx.stop();
      sy.stop();
    };
  }, []);

  return (
    <>
      <ol ref={root} className="tb-hours">
        {hours.map((hour) => (
          <li key={hour.href}>
            <a href={hour.href} data-hour={hour.href}>
              <time dateTime={hour.iso}>{hour.time}</time>
              <span className="tb-hours-title">{hour.title}</span>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img className="tb-hours-thumb" src={hour.photo} alt="" width={1536} height={1024} loading="lazy" decoding="async" data-look={hour.look} />
            </a>
          </li>
        ))}
      </ol>
      <div ref={card} className="tb-peek" data-open={active ? "" : undefined} aria-hidden="true">
        <div className="tb-peek-frame">
          {hours.map((hour) => (
            // eslint-disable-next-line @next/next/no-img-element
            <img key={hour.href} src={hour.photo} alt="" width={1536} height={1024} loading="lazy" decoding="async" data-on={hour.href === active || undefined} data-look={hour.look} />
          ))}
        </div>
      </div>
    </>
  );
}
