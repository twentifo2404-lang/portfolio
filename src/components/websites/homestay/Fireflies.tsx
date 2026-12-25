"use client";

import { useEffect, useRef } from "react";
import { prefersReducedMotion } from "@/components/websites/motion";

/**
 * Kelip-kelip over the paddy at night. A screen-sized canvas of very small yellow-green lights that wander,
 * pulse the way fireflies do (dark most of the time, then a slow flash) and drift towards the pointer.
 * It only runs while the part of the page with the given id is on screen.
 */

type Fly = { x: number; y: number; vx: number; vy: number; heading: number; phase: number; rate: number; size: number };

export function Fireflies({ watch, count = 24 }: { watch: string; count?: number }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const zone = document.getElementById(watch);
    const ctx = canvas?.getContext("2d");
    if (!canvas || !zone || !ctx) return;

    const still = prefersReducedMotion();
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    let w = 0;
    let h = 0;
    let raf = 0;
    let last = 0;
    const pointer = { x: 0, y: 0, live: false };

    // One soft glow, drawn once and stamped for every firefly.
    const glow = document.createElement("canvas");
    glow.width = glow.height = 64;
    const g = glow.getContext("2d");
    if (!g) return;
    const fade = g.createRadialGradient(32, 32, 0, 32, 32, 32);
    fade.addColorStop(0, "rgba(246, 255, 176, 1)");
    fade.addColorStop(0.16, "rgba(216, 246, 112, 0.9)");
    fade.addColorStop(0.5, "rgba(170, 226, 72, 0.2)");
    fade.addColorStop(1, "rgba(150, 210, 60, 0)");
    g.fillStyle = fade;
    g.fillRect(0, 0, 64, 64);

    const flies: Fly[] = Array.from({ length: count }, () => ({
      x: Math.random(),
      y: 0.2 + Math.random() * 0.75,
      vx: 0,
      vy: 0,
      heading: Math.random() * Math.PI * 2,
      phase: Math.random() * Math.PI * 2,
      rate: 0.5 + Math.random() * 0.9,
      size: 9 + Math.random() * 11,
    }));
    let placed = false;

    // The night starts at the top edge of the watched part. Fireflies keep below it and fade out above it,
    // so none of them stray up into the sunset while both are on screen.
    let ceiling = 0;

    const draw = (seconds: number) => {
      ctx.clearRect(0, 0, w, h);
      ctx.globalCompositeOperation = "lighter";
      for (const f of flies) {
        const pulse = Math.max(0, Math.sin(seconds * f.rate + f.phase));
        const bright = still ? 0.4 : 0.04 + 0.8 * pulse * pulse * pulse * pulse;
        const below = Math.min(1, Math.max(0, (f.y - ceiling) / 70));
        if (below === 0) continue;
        const size = f.size * (0.7 + 0.7 * bright);
        ctx.globalAlpha = bright * below;
        ctx.drawImage(glow, f.x - size / 2, f.y - size / 2, size, size);
      }
    };

    const resize = () => {
      const [pw, ph] = [w, h];
      w = window.innerWidth;
      h = window.innerHeight;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      for (const f of flies) {
        // Scattered as fractions of the screen at first, then kept in proportion when it changes size.
        f.x = placed ? (f.x / pw) * w : f.x * w;
        f.y = placed ? (f.y / ph) * h : f.y * h;
      }
      placed = true;
      if (still) {
        ceiling = zone.getBoundingClientRect().top;
        draw(0);
      }
    };

    const frame = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      ceiling = zone.getBoundingClientRect().top;
      const roof = Math.max(h * 0.1, ceiling + 90);
      for (const f of flies) {
        f.heading += (Math.random() - 0.5) * 2.4 * dt;
        let ax = Math.cos(f.heading) * 15;
        let ay = Math.sin(f.heading) * 9;
        if (pointer.live) {
          const dx = pointer.x - f.x;
          const dy = pointer.y - f.y;
          const d = Math.hypot(dx, dy) || 1;
          // Drawn in from a distance, but they keep a little room around the pointer itself.
          if (d < 420) {
            const pull = d > 80 ? 48 : -34;
            ax += (dx / d) * pull;
            ay += (dy / d) * pull;
          }
        }
        if (f.x < 30) ax += 40;
        if (f.x > w - 30) ax -= 40;
        if (f.y < roof) ay += 70;
        if (f.y > h - 24) ay -= 40;
        f.vx += (ax - f.vx * 0.9) * dt;
        f.vy += (ay - f.vy * 0.9) * dt;
        f.x += f.vx * dt;
        f.y += f.vy * dt;
      }
      draw(now / 1000);
      raf = requestAnimationFrame(frame);
    };

    const onMove = (e: PointerEvent) => {
      pointer.x = e.clientX;
      pointer.y = e.clientY;
      pointer.live = true;
    };
    const onLeave = () => {
      pointer.live = false;
    };

    resize();
    const watcher = new IntersectionObserver(
      ([entry]) => {
        cancelAnimationFrame(raf);
        raf = 0;
        if (entry.isIntersecting) {
          canvas.setAttribute("data-on", "");
          if (still) {
            ceiling = zone.getBoundingClientRect().top;
            draw(0);
          } else {
            last = performance.now();
            raf = requestAnimationFrame(frame);
          }
        } else {
          canvas.removeAttribute("data-on");
        }
      },
      { rootMargin: "0px 0px -12% 0px" },
    );
    watcher.observe(zone);
    window.addEventListener("resize", resize);
    window.addEventListener("pointermove", onMove, { passive: true });
    document.documentElement.addEventListener("pointerleave", onLeave);

    return () => {
      cancelAnimationFrame(raf);
      watcher.disconnect();
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", onMove);
      document.documentElement.removeEventListener("pointerleave", onLeave);
    };
  }, [watch, count]);

  return <canvas ref={ref} className="tb-flies" />;
}
