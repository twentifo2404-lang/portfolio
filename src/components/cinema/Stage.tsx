"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import { useCallback, useEffect, useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent as ReactPointerEvent, type ReactNode } from "react";
import { Feature, type FeatureHandle, type FeatureWork } from "@/components/cinema/Feature";
import { useAwake } from "@/components/cinema/fly";
import { createSpring, prefersReducedMotion, useMedia, useScrollProgress } from "@/components/websites/motion";
import { sparing, startFilm } from "@/components/websites/reel";

export type Screen = {
  key: string;
  name: string;
  /** The colour of the light this screen throws while it is at the front. */
  glow: string;
  media: ReactNode;
  /** A project the ring stops at: what is said under its screen, and what its closer look holds. Only the first `featured` screens have one. */
  work?: FeatureWork;
  /** For a screen the ring does not stop at: the part of this page a press on it leads to. */
  leads?: string;
};

/** One thing the headline claims, the screen on the ring that proves it, and the colour of the light while it is up. */
export type Turn = { ending: string; screen: number; glow: string | null };

/** How much of the scroll the opening takes, before the ring starts to turn. */
const OPEN = 0.16;

/**
 * The opening of the Cinema page: the title over a ring of screens, pinned while the page scrolls under it.
 *
 * At rest the headline's last line goes through what it claims, one claim at a time, and the ring turns to the screen
 * that proves each: the gold app, the agent team, a sample website playing, three films. The marks under the headline
 * show how long each stays, choose one, and stop the turning.
 *
 * The first stretch of scroll lifts the title away and brings the ring up; the rest turns it one project at a time and
 * says what each one is. When the scroll rests between two, the ring settles onto the nearer. The screen at the front
 * opens into a closer look.
 */
export function Stage({ start, turns, lede, screens, featured }: { start: string; turns: Turn[]; lede: ReactNode; screens: Screen[]; featured: number }) {
  const root = useRef<HTMLElement>(null);
  const pin = useRef<HTMLDivElement>(null);
  const title = useRef<HTMLDivElement>(null);
  const lift = useRef<HTMLDivElement>(null);
  const drum = useRef<HTMLDivElement>(null);
  const cells = useRef<HTMLElement[]>([]);
  const feature = useRef<FeatureHandle>(null);
  /** The screen that has left the ring for a closer look. */
  const gone = useRef<HTMLElement | null>(null);
  /** Where the ring is, in screens: `at` from the scroll, `idle` from the headline, and `settle`, which pulls it onto the nearest screen once the scroll rests. */
  const ring = useRef({ t: 0, at: 0, idle: 0, settle: 0, stop: 0, deep: false });
  const springs = useRef<{ idle: ReturnType<typeof createSpring>; settle: ReturnType<typeof createSpring> } | null>(null);
  const rest = useRef(0);
  const grip = useRef<{ x: number; y: number } | null>(null);
  /** The few elements that move as the ring comes up: the title, the pool of light, the ring, its marks and its words. */
  const rising = useRef<HTMLElement[]>([]);
  /** What was last written to the page, so that a frame in which nothing changed writes nothing. */
  const shown = useRef({ t: "", mirror: "", pos: "", off: screens.map((_, i) => String(Math.min(3, i, screens.length - i))) });

  const [stop, setStop] = useState(0);
  const [deep, setDeep] = useState(false);
  const [turn, setTurn] = useState(0);
  const [was, setWas] = useState<number | null>(null);
  const [stopped, setStopped] = useState(false);
  const awake = useAwake();
  const calm = useMedia("(prefers-reduced-motion: reduce)");
  /** The headline goes through its claims by itself until the visitor chooses one, and not at all where less motion is asked for. */
  const auto = awake && !calm && !stopped;
  const total = screens.length;
  const claim = turns[turn];
  const front = deep ? stop : claim.screen;
  const glow = deep ? screens[stop].glow : (claim.glow ?? screens[claim.screen].glow);

  /**
   * Turns the ring. On each frame that is one number on one element, which the browser acts on without restyling or
   * repainting anything else. The screens are darker the further round they are from the front, in steps of half a
   * screen: a screen is told its step only when it changes, and the stylesheet fades it from one shade to the next.
   */
  const draw = useCallback(() => {
    const el = drum.current;
    if (!el) return;
    const r = ring.current;
    const at = r.at + (Math.round(r.at) - r.at) * r.settle + r.idle * (1 - r.t);
    const pos = at.toFixed(4);
    if (pos === shown.current.pos) return;
    shown.current.pos = pos;
    el.style.setProperty("--cn-pos", pos);
    cells.current.forEach((cell, i) => {
      // How far round the ring this screen is from the front, the short way. Past two screens they are all as dark.
      let away = Math.abs(i - at) % total;
      if (away > total / 2) away = total - away;
      const step = Math.round(away * 2) / 2;
      const off = step > 2 ? "3" : String(step);
      if (off !== shown.current.off[i]) {
        shown.current.off[i] = off;
        cell.dataset.off = off;
      }
    });
  }, [total]);

  useEffect(() => {
    cells.current = Array.from(drum.current?.querySelectorAll<HTMLElement>(".cn-screen") ?? []);
    rising.current = Array.from(root.current?.querySelectorAll<HTMLElement>(".cn-title, .cn-floor, .cn-lift, .cn-ticks, .cn-caps") ?? []);
    // Both run in thousandths of a screen, so that they come to rest without a visible last step.
    const idle = createSpring((v) => { ring.current.idle = v / 1000; draw(); }, { stiffness: 30, damping: 12 });
    const settle = createSpring((v) => { ring.current.settle = v / 1000; draw(); }, { stiffness: 120, damping: 22 });
    springs.current = { idle, settle };
    return () => {
      idle.stop();
      settle.stop();
      window.clearTimeout(rest.current);
    };
  }, [draw]);

  // The ring turns to the screen that proves what the headline now says.
  useEffect(() => {
    const to = turns[turn].screen;
    const by = (to > total / 2 ? to - total : to) * 1000;
    if (prefersReducedMotion()) springs.current?.idle.jump(by);
    else springs.current?.idle.set(by);
  }, [turn, turns, total]);

  // The ring waits just under the title, however tall the title turns out to be on this screen.
  useEffect(() => {
    const el = title.current;
    const stage = root.current;
    if (!el || !stage) return;
    const watch = new ResizeObserver(() => stage.style.setProperty("--title-end", `${el.offsetTop + el.offsetHeight}px`));
    watch.observe(el);
    return () => watch.disconnect();
  }, []);

  // The room leans a little towards the mouse.
  useEffect(() => {
    const area = pin.current;
    const el = lift.current;
    if (!area || !el || prefersReducedMotion() || !window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    const x = createSpring((v) => el.style.setProperty("--cn-px", `${(v / 100).toFixed(3)}deg`), { stiffness: 90, damping: 18 });
    const y = createSpring((v) => el.style.setProperty("--cn-py", `${(v / 100).toFixed(3)}deg`), { stiffness: 90, damping: 18 });
    const move = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      const box = area.getBoundingClientRect();
      x.set((((e.clientX - box.left) / box.width) * 2 - 1) * 240);
      y.set((((e.clientY - box.top) / box.height) * 2 - 1) * -120);
    };
    const leave = () => {
      x.set(0);
      y.set(0);
    };
    area.addEventListener("pointermove", move);
    area.addEventListener("pointerleave", leave);
    return () => {
      area.removeEventListener("pointermove", move);
      area.removeEventListener("pointerleave", leave);
      x.stop();
      y.stop();
    };
  }, []);

  // Nothing moves on while the page is in a tab nobody is looking at.
  useEffect(() => {
    const seen = () => root.current?.toggleAttribute("data-away", document.hidden);
    document.addEventListener("visibilitychange", seen);
    return () => document.removeEventListener("visibilitychange", seen);
  }, []);

  // A screen that has a film plays it while the headline has it at the front: the sample website, and the three films.
  useEffect(() => {
    if (deep) return;
    const films = Array.from(cells.current[front]?.querySelectorAll<HTMLVideoElement>("video") ?? []);
    if (!films.length || sparing()) return;
    const lit = (e: Event) => (e.currentTarget as HTMLElement).setAttribute("data-on", "");
    for (const film of films) {
      if (!film.getAttribute("src") && film.dataset.src) film.src = film.dataset.src;
      film.addEventListener("playing", lit);
      startFilm(film);
    }
    return () => {
      for (const film of films) {
        film.removeEventListener("playing", lit);
        film.pause();
        film.removeAttribute("data-on");
      }
    };
  }, [front, deep]);

  useScrollProgress(root, {
    range: "contain",
    smooth: 0.16,
    cssVar: null,
    onProgress: (p, el) => {
      const r = ring.current;
      r.t = Math.min(1, p / OPEN);
      r.at = Math.max(0, (p - OPEN) / (1 - OPEN)) * (featured - 1);
      // --cn-t goes on the elements that read it, and not on the opening, where everything under it would be restyled each frame.
      const t = r.t.toFixed(4);
      if (t !== shown.current.t) {
        shown.current.t = t;
        for (const part of rising.current) part.style.setProperty("--cn-t", t);
        const mirror = String(Math.round(r.t * 4) / 4);
        if (mirror !== shown.current.mirror) {
          shown.current.mirror = mirror;
          drum.current?.style.setProperty("--mirror", mirror);
        }
      }
      el.toggleAttribute("data-moved", r.t > 0.02);
      // While the scroll moves, the ring follows it exactly. Once it rests, the ring settles onto the nearest screen.
      window.clearTimeout(rest.current);
      if (!prefersReducedMotion()) {
        springs.current?.settle.set(0);
        rest.current = window.setTimeout(() => springs.current?.settle.set(1000), 140);
      }
      draw();
      const now = Math.round(r.at);
      if (now !== r.stop) {
        r.stop = now;
        setStop(now);
      }
      const isDeep = r.t > 0.6;
      if (isDeep !== r.deep) {
        r.deep = isDeep;
        setDeep(isDeep);
      }
    },
  });

  /** Scrolls to where project `i` is at the front. */
  const go = (i: number) => {
    const el = root.current;
    if (!el) return;
    const to = Math.max(0, Math.min(featured - 1, i));
    const top = el.getBoundingClientRect().top + window.scrollY;
    const run = el.offsetHeight - window.innerHeight;
    window.scrollTo({ top: top + (OPEN + (to / (featured - 1)) * (1 - OPEN)) * run + 2 });
  };

  /** Takes project `i`'s screen off the ring and opens its closer look. */
  const look = (i: number) => {
    const cell = cells.current[i];
    feature.current?.open(i, cell?.getBoundingClientRect() ?? null);
    if (cell) {
      cell.style.visibility = "hidden";
      gone.current = cell;
    }
  };

  const next = () => {
    setWas(turn);
    setTurn((turn + 1) % turns.length);
  };
  const choose = (i: number) => {
    setStopped(true);
    if (i === turn) return;
    setWas(turn);
    setTurn(i);
  };
  const hold = (on: boolean) => root.current?.toggleAttribute("data-hold", on);
  const holdOnMouse = (e: ReactPointerEvent) => {
    if (e.pointerType === "mouse") hold(true);
  };

  const onTickKey = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
    e.preventDefault();
    const to = Math.max(0, Math.min(featured - 1, ring.current.stop + (e.key === "ArrowRight" ? 1 : -1)));
    go(to);
    e.currentTarget.querySelectorAll<HTMLButtonElement>(".cn-tick")[to]?.focus({ preventScroll: true });
  };

  return (
    <section
      ref={root}
      id="work"
      className="cn-stage"
      aria-label="Selected work"
      data-deep={deep || undefined}
      data-auto={auto || undefined}
      style={{ "--stops": featured, "--count": total } as CSSProperties}
    >
      <span id="reel" className="cn-reel-mark" aria-hidden="true" />
      <div
        ref={pin}
        className="cn-pin"
        // A finger drawn sideways across the ring turns it one project on or back.
        onPointerDown={(e) => {
          grip.current = e.pointerType === "touch" && ring.current.deep ? { x: e.clientX, y: e.clientY } : null;
        }}
        onPointerUp={(e) => {
          const from = grip.current;
          grip.current = null;
          if (!from) return;
          const dx = e.clientX - from.x;
          if (Math.abs(dx) > 44 && Math.abs(dx) > Math.abs(e.clientY - from.y) * 1.4) go(ring.current.stop + (dx < 0 ? 1 : -1));
        }}
        onPointerCancel={() => {
          grip.current = null;
        }}
      >
        <div ref={title} className="cn-title" inert={deep}>
          <h1 className="cn-h1" onPointerEnter={holdOnMouse} onPointerLeave={() => hold(false)}>
            <span>{start}</span>{" "}
            <em>
              {/* The first ending is the headline as it is read out; the others only take its place on screen. */}
              {turns.map((t, i) => (
                <span key={t.ending} data-on={i === turn || undefined} data-was={i === was || undefined} aria-hidden={i > 0 || undefined}>
                  {t.ending}
                </span>
              ))}
            </em>
          </h1>
          <div
            className="cn-marks"
            role="group"
            aria-label="What I build, one at a time"
            onPointerEnter={holdOnMouse}
            onPointerLeave={() => hold(false)}
            onFocus={() => hold(true)}
            onBlur={() => hold(false)}
            // The mark that has filled up hands over to the next.
            onAnimationEnd={(e) => {
              if (e.animationName === "cn-fill") next();
            }}
          >
            {turns.map((t, i) => (
              <button key={t.ending} type="button" aria-label={t.ending.replace(/\.$/, "")} aria-pressed={i === turn} onClick={() => choose(i)}>
                <i />
              </button>
            ))}
          </div>
          {lede}
        </div>

        <div className="cn-floor" aria-hidden="true" style={{ "--cn-glow": glow } as CSSProperties} />
        {/* The ring repeats what the words under it say, so it is kept from screen readers. */}
        <div className="cn-ring" aria-hidden="true">
          <div ref={lift} className="cn-lift">
            <div ref={drum} className="cn-drum">
              {screens.map((screen, i) => {
                const round = Math.min(i, total - i);
                return (
                  <div
                    key={screen.key}
                    className="cn-screen"
                    data-front={i === front || undefined}
                    // How far round from the front this screen starts, the short way: it says how dark it is. From then on draw() keeps it.
                    data-off={Math.min(3, round)}
                    data-stop={screen.work ? "" : undefined}
                    data-leads={screen.leads}
                    data-open={(deep && i === stop) || undefined}
                    style={{ "--i": i, "--o": round, "--glow": screen.glow } as CSSProperties}
                    onClick={
                      screen.work
                        ? () => (ring.current.deep && i === ring.current.stop ? look(i) : go(i))
                        : screen.leads
                          ? () => document.getElementById(screen.leads as string)?.scrollIntoView()
                          : undefined
                    }
                  >
                    {screen.media}
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* One mark for each project, under the screen like the chapters along a film's timeline, with a step back and a step on at its ends. */}
        <div className="cn-ticks" role="group" aria-label="Choose a project" inert={!deep} onKeyDown={onTickKey}>
          <button type="button" className="cn-step" aria-label="The project before" disabled={stop === 0} onClick={() => go(stop - 1)}>
            <ChevronLeft size={20} />
          </button>
          {screens.slice(0, featured).map((screen, i) => (
            <button key={screen.key} type="button" className="cn-tick" aria-label={screen.name} aria-pressed={i === stop} onClick={() => go(i)} />
          ))}
          <button type="button" className="cn-step" aria-label="The next project" disabled={stop === featured - 1} onClick={() => go(stop + 1)}>
            <ChevronRight size={20} />
          </button>
        </div>

        <div className="cn-caps">
          {screens.slice(0, featured).map((screen, i) => {
            const work = screen.work;
            if (!work) return null;
            return (
              <div key={screen.key} className="cn-cap" data-on={i === stop || undefined} inert={i !== stop || !deep}>
                <h2 className="cn-cap-name">{work.name}</h2>
                <p className="cn-cap-line">{work.line}</p>
                {work.facts.length > 0 && (
                  <dl className="cn-facts">
                    {work.facts.map((fact) => (
                      <div key={fact.label}>
                        <dt>{fact.value}</dt>
                        <dd>{fact.label}</dd>
                      </div>
                    ))}
                  </dl>
                )}
                <div className="cn-cap-acts">
                  <button type="button" className="cn-btn cn-btn-solid" onClick={() => look(i)}>
                    Look closer
                  </button>
                  {work.url && (
                    <a className="cn-text-link" href={work.url} target="_blank" rel="noreferrer">
                      Visit {work.domain}
                    </a>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <Feature
        ref={feature}
        works={screens.slice(0, featured).flatMap((screen) => screen.work ?? [])}
        boards={screens.slice(0, featured).map((screen) => screen.media)}
        onShut={() => {
          gone.current?.style.removeProperty("visibility");
          gone.current = null;
        }}
      />
    </section>
  );
}
