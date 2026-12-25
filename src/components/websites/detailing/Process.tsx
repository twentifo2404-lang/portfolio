"use client";

import { useEffect, useRef, useState } from "react";
import { createSpring, prefersReducedMotion, useScrollProgress } from "@/components/websites/motion";
import { Photo } from "@/components/websites/parts";

/**
 * The six steps of a coating job, as a plain list. Two things happen to it:
 * a short light travels down its left edge, level with the middle of the screen, and each step lights as it is reached
 * (the last one is the curing lamps, so there it turns amber); and with a mouse, pointing at a step brings up
 * its photograph beside the pointer. On touch screens the photographs sit in the rows instead.
 */

const IMG = "/websites/detailing";

const STEPS = [
  { name: "Decontaminate", time: "40 min", photo: "foam", text: "Snow foam, then iron and tar removers, lift what a wash leaves behind." },
  { name: "Clay", time: "45 min", photo: "paint", text: "A clay bar pulls out the grit you can feel but cannot see, until the paint is smooth as glass." },
  { name: "Compound", time: "3 to 4 hours", photo: "polish", text: "A cutting pad levels the clear coat by a few microns and takes the swirl marks with it." },
  { name: "Polish", time: "2 hours", photo: "hero", text: "A soft pad and a fine polish bring back the depth and a mirror reflection." },
  { name: "Coat", time: "2 hours", photo: "bonnet", text: "Two layers of 9H ceramic, wiped on one panel at a time and levelled by hand." },
  { name: "Cure", time: "12 hours", photo: "interior", text: "Overnight under infrared lamps, untouched, until the coating is hard. We do the cabin while it sets." },
];
const CURE = STEPS.length - 1;

export function Process() {
  const rail = useRef<HTMLDivElement>(null);
  const card = useRef<HTMLDivElement>(null);
  const [lit, setLit] = useState(-1);
  const [shown, setShown] = useState<number | null>(null);

  useScrollProgress(rail, {
    cssVar: null,
    onProgress: (_, el) => {
      // The light sits where the middle of the screen crosses the list.
      const box = el.getBoundingClientRect();
      const y = Math.max(0, Math.min(box.height, window.innerHeight * 0.5 - box.top));
      el.style.setProperty("--y", y.toFixed(1));
      let reached = -1;
      for (const item of el.querySelectorAll("li")) {
        if (item.offsetTop + 30 <= y) reached++;
      }
      setLit(reached);
    },
  });

  // The photograph trails the pointer on springs and leans a little into the direction it is moving.
  useEffect(() => {
    const el = rail.current;
    const peek = card.current;
    if (!el || !peek) return;

    const still = prefersReducedMotion();
    let x = 0;
    let y = 0;
    let lean = 0;
    let placed = false;
    const draw = () => {
      peek.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) rotate(${lean.toFixed(2)}deg)`;
    };
    const sx = createSpring((v) => { lean = still ? 0 : Math.max(-5, Math.min(5, (v - x) * 0.5)); x = v; draw(); }, { stiffness: 170, damping: 23 });
    const sy = createSpring((v) => { y = v; draw(); }, { stiffness: 170, damping: 23 });

    const clamp = (v: number, min: number, max: number) => Math.max(min, Math.min(Math.max(min, max), v));
    const move = (e: PointerEvent) => {
      // Only a mouse hovers. Fingers get the photographs in the rows instead.
      if (e.pointerType !== "mouse") return;
      const row = (e.target as Element).closest<HTMLElement>("[data-step]");
      setShown(row ? Number(row.dataset.step) : null);
      if (!row) return;

      // The photograph must never sit on the words of the step it belongs to.
      const w = peek.offsetWidth;
      const h = peek.offsetHeight;
      const box = row.getBoundingClientRect();
      const words = row.querySelector("p")?.getBoundingClientRect() ?? box;
      const time = row.querySelector(".kl-rail-time")?.getBoundingClientRect();
      const roomEnd = time && time.left > words.right ? time.left - 16 : box.right;
      let tx: number;
      let ty: number;
      if (roomEnd - (words.right + 24) >= w) {
        // Wide rows have empty space to the right of the words: stay in it, level with the pointer.
        tx = clamp(e.clientX + 28, words.right + 24, roomEnd - w);
        ty = clamp(e.clientY - h * 0.5, 12, window.innerHeight - h - 12);
      } else {
        // Narrow rows: sit just under the step (or over it, near the bottom of the screen) and follow sideways.
        tx = clamp(e.clientX - w * 0.5, 12, window.innerWidth - w - 12);
        ty = box.bottom + 10 + h <= window.innerHeight - 8 ? box.bottom + 10 : box.top - h - 10;
      }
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
      setShown(null);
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
    <div ref={rail} className="kl-rail" data-cure={lit >= CURE || undefined} data-peeking={shown !== null || undefined}>
      <ol>
        {STEPS.map((step, i) => (
          <li key={step.name} data-step={i} data-on={i <= lit || undefined} data-peek={i === shown || undefined}>
            <span className="kl-rail-no" aria-hidden="true">
              {String(i + 1).padStart(2, "0")}
            </span>
            <div className="kl-rail-what">
              <h3>{step.name}</h3>
              <p>{step.text}</p>
            </div>
            <span className="kl-rail-time">{step.time}</span>
            <Photo src={`${IMG}/${step.photo}.webp`} alt="" width={1536} height={1024} className="kl-rail-thumb" />
          </li>
        ))}
      </ol>
      <span className="kl-rail-light" aria-hidden="true" />

      <div ref={card} className="kl-peek" data-open={shown !== null || undefined} aria-hidden="true">
        <div className="kl-peek-frame">
          {STEPS.map((step, i) => (
            <Photo key={step.name} src={`${IMG}/${step.photo}.webp`} alt="" width={1536} height={1024} className={i === shown ? "kl-peek-on" : undefined} />
          ))}
        </div>
      </div>
    </div>
  );
}
