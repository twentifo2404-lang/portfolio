"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { createSpring, prefersReducedMotion, useInView } from "@/components/websites/motion";

/**
 * Wraps the menu. With a mouse, pointing at a dish that has a photo (`data-photo="roti"`) brings the photo
 * up beside the pointer; it trails behind on springs and leans into the direction it is moving.
 * On touch screens the stylesheet shows small photos in the rows instead.
 */
export function MenuPeek({ photos, children }: { photos: { id: string; src: string }[]; children: ReactNode }) {
  const root = useRef<HTMLDivElement>(null);
  const card = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState<string | null>(null);
  // The card is fixed to the screen, so its photos would all load with the page. Wait until the menu is close.
  const near = useInView(root, "600px");
  const [loaded, setLoaded] = useState(false);
  if (near && !loaded) setLoaded(true);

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
    const sx = createSpring((v) => { lean = still ? 0 : Math.max(-9, Math.min(9, (v - x) * 0.9)); x = v; draw(); }, { stiffness: 190, damping: 22 });
    const sy = createSpring((v) => { y = v; draw(); }, { stiffness: 190, damping: 22 });
    let placed = false;

    const move = (e: PointerEvent) => {
      const row = (e.target as Element).closest<HTMLElement>("[data-photo]");
      setActive(row?.dataset.photo ?? null);
      // Keep the photo to the right of the pointer unless that would push it off screen; never let it leave the screen.
      const w = peek.offsetWidth;
      const side = e.clientX + 32 + w > window.innerWidth - 8 ? e.clientX - w - 32 : e.clientX + 32;
      const tx = Math.max(8, Math.min(window.innerWidth - w - 8, side));
      const ty = Math.max(12, Math.min(window.innerHeight - peek.offsetHeight - 12, e.clientY - peek.offsetHeight / 2));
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
    <div ref={root} className="kp-peek-zone">
      {children}
      <div ref={card} className="kp-peek" data-open={active ? "" : undefined} aria-hidden="true">
        <div className="kp-peek-frame">
          {loaded &&
            photos.map((photo) => (
              // eslint-disable-next-line @next/next/no-img-element
              <img key={photo.id} src={photo.src} alt="" width={760} height={760} decoding="async" data-on={photo.id === active || undefined} />
            ))}
        </div>
      </div>
    </div>
  );
}
