"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { createSpring, prefersReducedMotion } from "@/components/websites/motion";

/**
 * Wraps the price list. With a mouse, pointing at a line that has a photo (`data-photo="drum"`) opens
 * that photo under the line; it trails the pointer on springs and leans a little into its own movement.
 * On touch screens the stylesheet shows a small photo in each line instead.
 */
export function Peek({ photos, children }: { photos: { id: string; src: string }[]; children: ReactNode }) {
  const root = useRef<HTMLDivElement>(null);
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
    let placed = false;
    const draw = () => {
      peek.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) rotate(${lean.toFixed(2)}deg)`;
    };
    const sx = createSpring(
      (v) => {
        lean = still ? 0 : Math.max(-6, Math.min(6, (v - x) * 0.6));
        x = v;
        draw();
      },
      { stiffness: 170, damping: 22 },
    );
    const sy = createSpring(
      (v) => {
        y = v;
        draw();
      },
      { stiffness: 170, damping: 22 },
    );

    const move = (e: PointerEvent) => {
      const row = (e.target as Element).closest<HTMLElement>("[data-photo]");
      setActive(row?.dataset.photo ?? null);
      if (!row) return;
      // The photo hangs just under the line being pointed at (or sits on top of it, near the bottom of the
      // screen), so it never covers the words it belongs to. Sideways, it follows the pointer.
      const w = peek.offsetWidth;
      const h = peek.offsetHeight;
      const line = row.getBoundingClientRect();
      const tx = Math.max(12, Math.min(window.innerWidth - w - 12, e.clientX - w * 0.3));
      const below = line.bottom + 10;
      const above = line.top - h - 10;
      const ty = below + h < window.innerHeight - 12 || above < 12 ? Math.min(below, window.innerHeight - h - 12) : above;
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
    <div ref={root} className="ps-peek-zone">
      {children}
      <div ref={card} className="ps-peek" data-open={active ? "" : undefined} aria-hidden="true">
        <div className="ps-peek-frame">
          {photos.map((photo) => (
            // eslint-disable-next-line @next/next/no-img-element
            <img key={photo.id} src={photo.src} alt="" loading="lazy" decoding="async" data-id={photo.id} data-on={photo.id === active || undefined} />
          ))}
        </div>
      </div>
    </div>
  );
}
