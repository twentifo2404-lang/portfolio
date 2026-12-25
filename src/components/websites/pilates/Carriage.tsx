"use client";

import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { createSpring, prefersReducedMotion, useScrollProgress } from "@/components/websites/motion";
import { CARRIAGE, FOOTWORK_SPRINGS, FRAMES, STOPS, TRAVEL_CM } from "./data";
import { coilPoints } from "./marks";
import { createMorph, type Morph } from "./morph";

/**
 * The signature: one movement on one machine. Five photographs from one tripod are joined into a single slide of the
 * carriage (see `morph.ts`), and everything hangs off one number, how far out the carriage is from 0 to 1.
 *
 * Under the photograph is the same machine drawn as a rail, to the photograph's own measurements: the plate is as long
 * as the real carriage, sits right under it, and travels as far as it does. Take hold of it (or of the photograph),
 * scroll, or use the arrow keys. A drag also moves the page, so the scroll position and the picture never disagree.
 */

const LAST = STOPS.length - 1;
const LONG = coilPoints(16);
const SHORT = coilPoints(5);
const clamp = (value: number) => Math.max(0, Math.min(1, value));

/** The carriage waits a moment before the scroll takes it out, and rests at the end so the last cue can be read. */
const LEAD = 0.02;
const REST = 0.88;
const toTravel = (scrolled: number) => clamp((scrolled - LEAD) / (REST - LEAD));
const toScroll = (travel: number) => (travel <= 0 ? 0 : LEAD + travel * (REST - LEAD));

/** The photograph nearest to a given travel: its words are the ones that show. */
function nearest(p: number) {
  let best = 0;
  for (let i = 1; i <= LAST; i++) if (Math.abs(STOPS[i] - p) < Math.abs(STOPS[best] - p)) best = i;
  return best;
}

type Grip = { x: number; from: number; width: number; page: number; reach: number; going: boolean };

/** `children` is the top of the page (the bar and the name). `intro` stands where the cues go until the carriage moves. */
export function Carriage({ children, intro }: { children: ReactNode; intro: ReactNode }) {
  const scene = useRef<HTMLElement>(null);
  const pin = useRef<HTMLDivElement>(null);
  const photo = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const rail = useRef<HTMLDivElement>(null);
  const api = useRef<{ scrolled: (raw: number) => void; go: (stop: number) => void } | null>(null);
  const [frame, setFrame] = useState(0);
  const [cm, setCm] = useState(0);
  const [away, setAway] = useState(false);
  const [held, setHeld] = useState(false);
  const [ready, setReady] = useState(false);
  // The stop the arrow keys are heading for, so quick presses add up instead of waiting for the carriage.
  const [aim, setAim] = useState<number | null>(null);
  const current = FRAMES[frame];

  useScrollProgress(scene, { range: "contain", cssVar: null, onProgress: (raw) => api.current?.scrolled(raw) });

  useEffect(() => {
    const section = scene.current;
    const stage = pin.current;
    const shot = photo.current;
    const sheet = canvas.current;
    const track = rail.current;
    if (!section || !stage || !shot || !sheet || !track) return;

    // With motion reduced the stage is not pinned, and the rail alone moves the carriage.
    const loose = prefersReducedMotion();
    let p = 0;
    let morph: Morph | null = null;
    let grip: Grip | null = null;
    let aimed: number | null = null;
    // Where the page is gliding to after a drag. Until it lands, scrolling is only catching up with the carriage.
    let landing: number | null = null;
    let nudge = 0;
    let started = false;
    let gone = false;

    const show = (next: number) => {
      p = clamp(next);
      stage.style.setProperty("--p", p.toFixed(4));
      morph?.draw(p);
      setFrame(nearest(p));
      setCm(Math.round(p * TRAVEL_CM));
      if (!nudge) setAway(p > 0.03);
      if (aimed !== null && Math.abs(p - STOPS[aimed]) < 0.01) {
        aimed = null;
        setAim(null);
      }
    };
    // The spring works in thousandths of the travel, so it settles to within a hair.
    const spring = createSpring((value) => show(value / 1000), { stiffness: 210, damping: 30 });

    const pageFor = (travel: number) => {
      const box = section.getBoundingClientRect();
      return window.scrollY + box.top + toScroll(travel) * (box.height - window.innerHeight);
    };
    const stopNudge = () => {
      if (!nudge) return;
      cancelAnimationFrame(nudge);
      nudge = 0;
      spring.jump(p * 1000);
    };
    /** Once, as the page opens: the carriage slides out a little and the springs bring it home. */
    const startNudge = () => {
      let began = 0;
      const step = (now: number) => {
        began ||= now;
        const t = (now - began) / 1900;
        if (t >= 1) {
          nudge = 0;
          show(0);
          return;
        }
        nudge = requestAnimationFrame(step);
        show(0.17 * Math.sin(Math.PI * t ** 0.72) ** 2);
      };
      nudge = requestAnimationFrame(step);
    };
    const glide = (travel: number) => {
      stopNudge();
      landing = null;
      if (loose) spring.jump(travel * 1000);
      else window.scrollTo({ top: pageFor(travel), behavior: "smooth" });
    };

    /* taking hold */

    const press = (event: PointerEvent) => {
      if (grip || event.button > 0 || !event.isPrimary) return;
      const el = event.currentTarget as HTMLElement;
      const box = shot.getBoundingClientRect();
      stopNudge();
      if (el === track) {
        // A press on the rail beside the plate sends the carriage there.
        const at = ((event.clientX - box.left) / box.width) * 100;
        const plate = CARRIAGE.left + p * CARRIAGE.travel;
        if (at < plate - 1 || at > plate + CARRIAGE.width + 1) {
          glide(clamp((at - CARRIAGE.left - CARRIAGE.width / 2) / CARRIAGE.travel));
          return;
        }
      }
      spring.stop();
      grip = { x: event.clientX, from: p, width: box.width, page: window.scrollY, reach: 0, going: event.pointerType === "mouse" };
      el.setPointerCapture(event.pointerId);
      if (grip.going) setHeld(true);
    };
    const drag = (event: PointerEvent) => {
      if (!grip) return;
      const moved = event.clientX - grip.x;
      if (!grip.going) {
        // A finger may be about to scroll instead; wait until it clearly goes sideways.
        if (Math.abs(moved) < 5) return;
        grip.going = true;
        grip.x = event.clientX;
        setHeld(true);
        return;
      }
      const travel = clamp(grip.from + moved / ((grip.width * CARRIAGE.travel) / 100));
      spring.jump(travel * 1000);
      if (loose) return;
      // The page follows to where scrolling would have shown the same picture, eased in so it never jumps.
      grip.reach = Math.max(grip.reach, Math.min(1, Math.abs(moved) / 90));
      const top = grip.page + (pageFor(travel) - grip.page) * grip.reach;
      window.scrollTo({ top, behavior: "instant" });
    };
    const release = () => {
      if (!grip) return;
      const { going, from } = grip;
      grip = null;
      setHeld(false);
      if (loose) return;
      if (going && Math.abs(p - from) > 0.002) {
        landing = pageFor(p);
        window.scrollTo({ top: landing, behavior: "smooth" });
      } else {
        const box = section.getBoundingClientRect();
        spring.set(toTravel(clamp(-box.top / Math.max(1, box.height - window.innerHeight))) * 1000);
      }
    };
    const surfaces = [shot, track];
    for (const el of surfaces) {
      el.addEventListener("pointerdown", press);
      el.addEventListener("pointermove", drag);
      el.addEventListener("pointerup", release);
      el.addEventListener("pointercancel", release);
    }
    // Any scrolling of the visitor's own takes over from a glide.
    const takeOver = () => {
      landing = null;
    };
    window.addEventListener("wheel", takeOver, { passive: true });
    window.addEventListener("touchstart", takeOver, { passive: true });

    api.current = {
      scrolled: (raw) => {
        if (loose || grip) return;
        const travel = toTravel(raw);
        if (!started) {
          started = true;
          if (travel > 0) spring.jump(travel * 1000);
          return;
        }
        if (landing !== null) {
          if (Math.abs(window.scrollY - landing) > 1.5) return;
          landing = null;
        }
        if (travel !== p) stopNudge();
        if (!nudge) spring.set(travel * 1000);
      },
      go: (stop) => {
        aimed = stop;
        setAim(stop);
        glide(STOPS[stop]);
      },
    };

    /* the picture */

    const fit = () => morph?.resize(shot.clientWidth, window.devicePixelRatio);
    const watch = new ResizeObserver(fit);
    const lost = () => {
      morph = null;
      setReady(false);
    };
    sheet.addEventListener("webglcontextlost", lost);
    const images = Array.from(shot.querySelectorAll("img"));
    let taken = "";
    /** Hands the photographs over to be joined. Again when a wider window has made the browser fetch the bigger ones. */
    const take = async () => {
      await Promise.all(images.map((image) => image.decode()));
      const sources = images.map((image) => image.currentSrc);
      if (gone || sources.join() === taken) return;
      taken = sources.join();
      // An image with a srcset gives its size as laid out on the page. A plain copy of the same file has its true size.
      const files = await Promise.all(
        sources.map(async (src) => {
          const file = new Image();
          file.src = src;
          await file.decode();
          return file;
        }),
      );
      if (gone) return;
      const first = !morph;
      morph ??= createMorph(sheet, STOPS);
      if (!morph) return;
      morph.load(files);
      morph.draw(p);
      fit();
      if (!first) return;
      watch.observe(shot);
      setReady(true);
      if (!loose && window.scrollY < 8 && p === 0 && !grip) startNudge();
    };
    // A photograph that will not load leaves the plain ones to dissolve by themselves.
    const onLoad = () => void take().catch(() => {});
    for (const image of images) image.addEventListener("load", onLoad);
    onLoad();

    return () => {
      gone = true;
      for (const el of surfaces) {
        el.removeEventListener("pointerdown", press);
        el.removeEventListener("pointermove", drag);
        el.removeEventListener("pointerup", release);
        el.removeEventListener("pointercancel", release);
      }
      window.removeEventListener("wheel", takeOver);
      window.removeEventListener("touchstart", takeOver);
      sheet.removeEventListener("webglcontextlost", lost);
      for (const image of images) image.removeEventListener("load", onLoad);
      watch.disconnect();
      cancelAnimationFrame(nudge);
      nudge = 0;
      spring.stop();
      morph?.destroy();
      api.current = null;
    };
  }, []);

  const measures = {
    "--p": 0,
    "--bed": CARRIAGE.bed,
    "--end": CARRIAGE.end,
    "--bar": CARRIAGE.bar,
    "--left": CARRIAGE.left,
    "--wide": CARRIAGE.width,
    "--travel": CARRIAGE.travel,
  } as CSSProperties;

  return (
    <section ref={scene} id="carriage" tabIndex={-1} className="ln-move" aria-label="Lentur, and footwork on the reformer">
      <div ref={pin} className="ln-move-pin" data-held={held || undefined} data-away={away || undefined} style={measures}>
        {children}

        <div ref={photo} className="ln-move-photo">
          {FRAMES.map((item, i) => (
            <div key={item.name} className="ln-move-frame" data-on={i <= frame || undefined} aria-hidden={i !== frame || undefined}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={item.photo}
                srcSet={`${item.photo} 1536w, ${item.large} 2304w`}
                sizes="100vw"
                alt={i === frame ? item.alt : ""}
                width={1536}
                height={1024}
                fetchPriority={i === 0 ? "high" : "low"}
                draggable={false}
              />
            </div>
          ))}
          <canvas ref={canvas} className="ln-move-canvas" data-ready={ready || undefined} aria-hidden="true" />
        </div>

        {/* The machine as a drawing, to the photograph's measurements: spring bar, springs, carriage, rail. */}
        <div ref={rail} className="ln-rail">
          <span className="ln-rail-bed" aria-hidden="true" />
          <span className="ln-rail-bar" aria-hidden="true" />
          <span className="ln-rail-springs" aria-hidden="true">
            {FOOTWORK_SPRINGS.map((tone, i) => (
              <svg key={i} className="ln-coil" data-tone={tone} viewBox="0 0 100 10" preserveAspectRatio="none">
                <polyline points={LONG} fill="none" stroke="currentColor" strokeWidth="1.25" strokeLinejoin="round" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
              </svg>
            ))}
          </span>
          <span className="ln-rail-ticks" aria-hidden="true">
            {STOPS.map((at, i) => (
              <span key={at} data-on={(away ? i === frame : i === 0) || undefined} style={{ "--at": at } as CSSProperties} />
            ))}
          </span>
          <span className="ln-rail-plate" aria-hidden="true">
            <span className="ln-rail-knob">
              <svg width="6" height="10" viewBox="0 0 6 10" fill="none">
                <path d="M5 1 1 5l4 4" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
              <span>{away || held ? `${cm} cm` : "Slide"}</span>
              <svg width="6" height="10" viewBox="0 0 6 10" fill="none">
                <path d="m1 1 4 4-4 4" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </span>
          </span>
          <input
            className="ln-rail-range sx-sr"
            type="range"
            min={0}
            max={LAST}
            step={1}
            value={aim ?? frame}
            onChange={(event) => api.current?.go(Number(event.target.value))}
            aria-label="Slide the carriage"
            aria-valuetext={`${FRAMES[aim ?? frame].name}. ${FRAMES[aim ?? frame].cue}`}
          />
          <p className="ln-rail-hint">
            Drag it<span className="ln-hint-scroll">, or just scroll</span>. <span className="ln-hint-keys">The arrow keys work too.</span>
          </p>
        </div>

        <div className="ln-move-words">
          <div className="ln-move-intro">{intro}</div>
          <div className="ln-move-read">
            <p className="ln-move-cue">
              <span key={current.name}>{current.cue}</span>
            </p>
            <dl className="ln-move-facts">
              <div>
                <dt>Working</dt>
                <dd>
                  <span key={current.name}>{current.working}</span>
                </dd>
              </div>
              <div>
                <dt>Springs</dt>
                <dd className="ln-move-set">
                  <span aria-hidden="true">
                    {FOOTWORK_SPRINGS.map((tone, i) => (
                      <svg key={i} className="ln-coil" data-tone={tone} viewBox="0 0 100 10" preserveAspectRatio="none">
                        <polyline points={SHORT} fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
                      </svg>
                    ))}
                  </span>
                  Two red, one blue
                </dd>
              </div>
            </dl>
          </div>
        </div>
      </div>
    </section>
  );
}
