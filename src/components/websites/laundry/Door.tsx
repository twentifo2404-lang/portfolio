"use client";

import { useEffect, useRef } from "react";
import { prefersReducedMotion, useInView, useScrollProgress, useScrollVelocity } from "@/components/websites/motion";

/**
 * The washer door in the hero, made from one photograph used twice: a still copy for the chrome trim,
 * and a turning copy for what is behind the glass. It tumbles slowly on its own. Scrolling the page
 * spins it faster in that direction, and it winds back down like something heavy.
 */

/** Degrees per second at rest. */
const TUMBLE = 13;

export function Door() {
  const root = useRef<HTMLDivElement>(null);
  const spin = useRef<HTMLDivElement>(null);
  const push = useRef(0);
  const state = useRef({ angle: 0, speed: 0, born: 0 });
  const inView = useInView(root, "160px");

  // --p drifts the door a little against the scroll, so it sits behind the page rather than on it.
  useScrollProgress(root);
  useScrollVelocity((v) => {
    push.current = Math.max(-640, Math.min(640, v * 240));
  });

  useEffect(() => {
    const drum = spin.current;
    if (!drum || !inView || prefersReducedMotion()) return;
    const s = state.current;
    if (!s.born) s.born = performance.now();
    let raf = 0;
    let last = performance.now();

    const frame = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      // It waits for the door to finish opening up on screen, then leans towards its target speed.
      const target = now - s.born < 900 ? 0 : TUMBLE + push.current;
      s.speed += (target - s.speed) * (1 - Math.exp(-dt * 2.2));
      s.angle = (s.angle + s.speed * dt) % 360;
      drum.style.transform = `rotate(${s.angle.toFixed(2)}deg)`;
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(raf);
  }, [inView]);

  return (
    <div className="ps-door" ref={root}>
      <div className="ps-door-disc">
        <div className="ps-door-trim">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/websites/laundry/drum.webp" alt="" width={1000} height={1000} fetchPriority="high" decoding="async" draggable={false} />
        </div>
        <div className="ps-door-drum">
          <div className="ps-door-spin" ref={spin}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/websites/laundry/drum.webp"
              alt="Looking through a washer door at lilac, white and orange clothes turning in foam"
              width={1000}
              height={1000}
              decoding="async"
              draggable={false}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
