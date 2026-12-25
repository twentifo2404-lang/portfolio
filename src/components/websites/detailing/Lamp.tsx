"use client";

import { useEffect, useRef } from "react";
import { createSpring, prefersReducedMotion, useScrollProgress } from "@/components/websites/motion";
import { Photo } from "@/components/websites/parts";

/**
 * A coated bonnet in the dark, and an inspection lamp. The photo is shown twice: once dim, and once bright
 * inside a soft round pool of light that follows the pointer (or a finger) and shows the beads of water up close.
 * When nobody is pointing, the lamp crosses the panel as the page scrolls.
 *
 * The pool is a window that moves while the bright photo inside it is moved back by the same amount,
 * so both are plain transforms and the picture never has to be redrawn.
 */

const IMG = "/websites/detailing";

export function Lamp() {
  const box = useRef<HTMLDivElement>(null);
  const aim = useRef<{ drift: (p: number) => void } | null>(null);

  useScrollProgress(box, { cssVar: null, onProgress: (p) => aim.current?.drift(p) });

  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const still = prefersReducedMotion();
    let pointing = false;
    let across = 0.5;

    const sx = createSpring((v) => el.style.setProperty("--lx", v.toFixed(1)), { stiffness: 110, damping: 19 });
    const sy = createSpring((v) => el.style.setProperty("--ly", v.toFixed(1)), { stiffness: 110, damping: 19 });
    const go = (x: number, y: number, now = false) => {
      if (now || still) {
        sx.jump(x);
        sy.jump(y);
      } else {
        sx.set(x);
        sy.set(y);
      }
    };
    /** Where the lamp rests when nobody is pointing. */
    const rest = (now = false) => {
      const r = el.getBoundingClientRect();
      go(r.width * across, r.height * 0.52, now);
    };
    rest(true);
    el.setAttribute("data-lit", "");

    const move = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      pointing = true;
      go(e.clientX - r.left, e.clientY - r.top);
    };
    const leave = () => {
      pointing = false;
      rest();
    };
    // A finger that lifts is gone; a mouse button coming up is still hovering.
    const lift = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") leave();
    };
    el.addEventListener("pointerdown", move);
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerleave", leave);
    el.addEventListener("pointerup", lift);
    el.addEventListener("pointercancel", leave);

    aim.current = {
      drift: (p) => {
        if (still) return;
        across = 0.16 + p * 0.68;
        if (!pointing) rest();
      },
    };

    return () => {
      el.removeEventListener("pointerdown", move);
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerleave", leave);
      el.removeEventListener("pointerup", lift);
      el.removeEventListener("pointercancel", leave);
      sx.stop();
      sy.stop();
      aim.current = null;
    };
  }, []);

  return (
    <div ref={box} className="kl-lamp">
      <Photo
        src={`${IMG}/bonnet.webp`}
        alt="Round beads of water standing on a ceramic-coated bonnet, each one catching the studio lights"
        width={1536}
        height={1024}
        className="kl-lamp-base"
      />
      <div className="kl-lamp-pool" aria-hidden="true">
        <Photo src={`${IMG}/bonnet.webp`} alt="" width={1536} height={1024} className="kl-lamp-lit" />
      </div>
    </div>
  );
}
