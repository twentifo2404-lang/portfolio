"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { prefersReducedMotion, useScrollProgress } from "@/components/websites/motion";
import { Roll } from "@/components/websites/parts";
import { Fireflies } from "./Fireflies";

/**
 * The root of the Tepi Bendang page. The page is one day at the house, so this turns scroll position
 * into a time of day and moves the light to match: the sun's glow crossing the sky, moonlight, the stars
 * and the clock in the corner.
 *
 * Every part of the day is marked with `data-time` (minutes after midnight). The time on the clock is
 * whatever that marker says when the part reaches a line two-fifths down the screen, blended in between.
 */

const SUNRISE = 400; // 6:40 am
const SUNSET = 1180; // 7:40 pm
const MOONRISE = 1170;
const LAST = 1410; // 11:30 pm, at the very bottom of the page
const PROBE = 0.4;

/** Stars as one long box-shadow, from a fixed seed so the server and the browser draw the same sky. */
function starField(seed: number, count: number) {
  let s = seed;
  const next = () => {
    s = (s * 1664525 + 1013904223) % 4294967296;
    return s / 4294967296;
  };
  return Array.from({ length: count }, () => {
    const x = (next() * 100).toFixed(2);
    const y = (next() * 100).toFixed(2);
    const bright = next() < 0.1;
    const alpha = (bright ? 0.75 + next() * 0.25 : 0.18 + next() * 0.42).toFixed(2);
    return `${x}vw ${y}vh 0 ${bright ? 0.4 : 0}px rgb(255 250 236 / ${alpha})`;
  }).join(", ");
}
const STARS_NEAR = starField(7, 80);
const STARS_FAR = starField(91, 120);

const clamp = (v: number, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, v));
const mix = (a: number[], b: number[], t: number) => a.map((c, i) => Math.round(c + (b[i] - c) * t));

function clockText(minutes: number) {
  const hour24 = Math.floor(minutes / 60) % 24;
  const hour = hour24 % 12 === 0 ? 12 : hour24 % 12;
  return `${hour}:${String(minutes % 60).padStart(2, "0")} ${hour24 < 12 ? "am" : "pm"}`;
}

/** What that hour is called in Malay. */
function partOfDay(minutes: number) {
  if (minutes < 420) return "subuh";
  if (minutes < 720) return "pagi";
  if (minutes < 840) return "tengah hari";
  if (minutes < 1110) return "petang";
  if (minutes < 1200) return "senja";
  return "malam";
}

/** Puts a light's centre at a point given in hundredths of the screen's width and height. */
function place(el: HTMLElement, x: number, y: number) {
  el.style.transform = `translate3d(calc(${x.toFixed(3)}vw - 50%), calc(${y.toFixed(3)}vh - 50%), 0)`;
}

export function Day({ className, children }: { className: string; children: ReactNode }) {
  const root = useRef<HTMLDivElement>(null);
  const sun = useRef<HTMLDivElement>(null);
  const moon = useRef<HTMLDivElement>(null);
  const stars = useRef<HTMLDivElement>(null);
  const clock = useRef<HTMLDivElement>(null);
  const map = useRef({ anchors: [] as { y: number; t: number }[], height: 0, vh: 0 });
  const [minutes, setMinutes] = useState(350);

  useEffect(() => {
    const el = root.current;
    if (!el) return;

    // Where each part of the day starts on the page. Measured again whenever the page changes size.
    const measure = () => {
      const vh = window.innerHeight;
      const height = el.offsetHeight;
      const anchors = Array.from(el.querySelectorAll<HTMLElement>("[data-time]")).map((part, i) => ({
        y: i === 0 ? vh * PROBE : part.getBoundingClientRect().top + window.scrollY,
        t: Number(part.dataset.time),
      }));
      if (anchors.length) {
        const end = Math.max(height - vh + vh * PROBE, anchors[anchors.length - 1].y + 1);
        anchors.push({ y: end, t: LAST });
      }
      map.current = { anchors, height, vh };
    };
    measure();
    const sizes = new ResizeObserver(measure);
    sizes.observe(el);
    window.addEventListener("resize", measure);

    // Links within the page glide there, so jumping from dawn to the booking form runs the whole day past.
    const onClick = (event: MouseEvent) => {
      const link = (event.target as Element | null)?.closest<HTMLAnchorElement>('a[href^="#"]');
      if (!link || link.closest("[data-demo]") || event.metaKey || event.ctrlKey || event.shiftKey) return;
      const target = document.getElementById(link.hash.slice(1));
      if (!target) return;
      event.preventDefault();
      target.scrollIntoView({ behavior: prefersReducedMotion() ? "auto" : "smooth", block: "start" });
      if (!target.hasAttribute("tabindex")) target.setAttribute("tabindex", "-1");
      target.focus({ preventScroll: true });
      history.replaceState(null, "", link.hash);
    };
    el.addEventListener("click", onClick);

    return () => {
      sizes.disconnect();
      window.removeEventListener("resize", measure);
      el.removeEventListener("click", onClick);
    };
  }, []);

  useScrollProgress(root, {
    range: "contain",
    smooth: 0.09,
    cssVar: null,
    onProgress: (p) => {
      const { anchors, height, vh } = map.current;
      if (anchors.length < 2) return;

      const probe = p * Math.max(1, height - vh) + vh * PROBE;
      let time = anchors[0].t;
      for (let i = 0; i < anchors.length - 1; i++) {
        const [a, b] = [anchors[i], anchors[i + 1]];
        if (probe >= a.y) time = a.t + (b.t - a.t) * clamp((probe - a.y) / (b.y - a.y));
      }

      if (sun.current) {
        const angle = (Math.PI * (time - SUNRISE)) / (SUNSET - SUNRISE);
        const lift = Math.sin(angle);
        // Red on the horizon, gold a little higher, nearly white overhead.
        const rgb = lift < 0.35 ? mix([255, 112, 66], [255, 196, 112], clamp(lift / 0.35)) : mix([255, 196, 112], [255, 249, 226], clamp((lift - 0.35) / 0.5));
        // Up from the lower left, over the top, down to the lower right.
        const arc = clamp(angle, -0.2, Math.PI + 0.2);
        place(sun.current, 50 - 46 * Math.cos(arc), 100 - 92 * Math.sin(arc));
        sun.current.style.color = `rgb(${rgb.join(" ")})`;
        sun.current.style.opacity = clamp((lift + 0.1) * 6).toFixed(3);
      }
      if (moon.current) {
        // Moonlight climbs the left edge of the screen, in the margin beside the text.
        const climb = Math.sin(clamp((Math.PI * (time - MOONRISE)) / 720, -0.2, Math.PI / 2));
        place(moon.current, 2.5 + 0.3 * climb, 104 - 106 * climb);
        moon.current.style.opacity = clamp(climb * 5).toFixed(3);
      }
      if (stars.current) stars.current.style.opacity = clamp((time - 1175) / 80).toFixed(3);
      if (clock.current) {
        clock.current.style.setProperty("--tb-hour", `${(time / 2).toFixed(2)}deg`);
        clock.current.style.setProperty("--tb-min", `${(time * 6).toFixed(1)}deg`);
      }
      setMinutes(Math.round(time / 5) * 5);
    },
  });

  return (
    <div ref={root} className={className}>
      {children}

      <div className="tb-heavens" aria-hidden="true">
        <div ref={stars} className="tb-stars">
          <i style={{ boxShadow: STARS_FAR }} />
          <i style={{ boxShadow: STARS_NEAR }} />
        </div>
        <div ref={sun} className="tb-sun" />
        <div ref={moon} className="tb-moon" />
        <Fireflies watch="malam" />
      </div>

      <div ref={clock} className="tb-clock" aria-hidden="true">
        <span className="tb-clock-face">
          <i className="tb-clock-hour" />
          <i className="tb-clock-min" />
        </span>
        <span className="tb-clock-text">
          <Roll value={clockText(minutes)} />
          <small>{partOfDay(minutes)}</small>
        </span>
      </div>
    </div>
  );
}
