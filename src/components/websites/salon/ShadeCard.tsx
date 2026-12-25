"use client";

import { useEffect, useRef, useState, type CSSProperties, type MouseEvent, type PointerEvent } from "react";
import { createSpring, prefersReducedMotion } from "@/components/websites/motion";
import { IMG, SHADES } from "./data";
import { useSalon } from "./Salon";

/**
 * The card itself: five locks of hair hanging from a rail, each cropped from its own photograph.
 *
 * They are radio buttons, so the arrow keys work as they do anywhere. The card is also a slider: press and draw a
 * finger along it, and the locks lengthen under it as it passes. One number does all of that: `--pos`, the place on
 * the card in locks (0 is the first, 3.5 is halfway between the fourth and the fifth).
 */

const LAST = SHADES.length - 1;
const clamp = (value: number) => Math.min(LAST, Math.max(0, value));

type Grip = { id: number; x: number; y: number; drawing: boolean; caught: boolean; aim: number; samples: { t: number; at: number }[] };

export function ShadeCard() {
  const { shade, choose } = useSalon();
  const index = SHADES.indexOf(shade);
  const row = useRef<HTMLDivElement>(null);
  const grip = useRef<Grip | null>(null);
  const spring = useRef<ReturnType<typeof createSpring> | null>(null);
  const place = useRef(0);
  const swallow = useRef(false);
  const [held, setHeld] = useState(false);

  useEffect(() => {
    const el = row.current;
    if (!el) return;
    // The spring counts in hundredths of a lock, so it comes to rest within a hair of it.
    const s = createSpring(
      (value) => {
        place.current = value / 100;
        el.style.setProperty("--pos", place.current.toFixed(4));
        if (grip.current?.drawing && Math.abs(place.current - grip.current.aim) < 0.06) grip.current.caught = true;
      },
      { stiffness: 260, damping: 27 },
    );
    spring.current = s;
    return () => s.stop();
  }, []);

  // However the shade was chosen, the marker goes to it. While a finger is on the card it follows the finger instead.
  useEffect(() => {
    if (grip.current?.drawing) return;
    if (prefersReducedMotion()) spring.current?.jump(index * 100);
    else spring.current?.set(index * 100);
  }, [index]);

  const under = (clientX: number) => {
    const box = row.current?.getBoundingClientRect();
    return box ? clamp(((clientX - box.left) / box.width) * SHADES.length - 0.5) : index;
  };

  const follow = (event: PointerEvent, g: Grip) => {
    g.aim = under(event.clientX);
    if (g.caught || prefersReducedMotion()) spring.current?.jump(g.aim * 100);
    else spring.current?.set(g.aim * 100);
    g.samples.push({ t: event.timeStamp, at: g.aim });
    if (g.samples.length > 6) g.samples.shift();
    choose(SHADES[Math.round(g.aim)].id);
  };

  const down = (event: PointerEvent) => {
    if (event.button || grip.current) return;
    grip.current = { id: event.pointerId, x: event.clientX, y: event.clientY, drawing: false, caught: false, aim: index, samples: [] };
  };

  const move = (event: PointerEvent) => {
    const g = grip.current;
    if (!g || g.id !== event.pointerId) return;
    if (!g.drawing) {
      const across = Math.abs(event.clientX - g.x);
      if (across < 5 || across < Math.abs(event.clientY - g.y)) return;
      g.drawing = true;
      row.current?.setPointerCapture(event.pointerId);
      setHeld(true);
    }
    follow(event, g);
  };

  const up = (event: PointerEvent) => {
    const g = grip.current;
    if (!g || g.id !== event.pointerId) return;
    grip.current = null;
    if (!g.drawing) return;
    setHeld(false);
    // The click that a browser may send after this belongs to the drag. It comes at once or not at all.
    swallow.current = event.type === "pointerup";
    setTimeout(() => {
      swallow.current = false;
    }, 60);
    // Where it would coast to at the speed it was let go: a flick carries on to the next lock.
    const first = g.samples.find((sample) => event.timeStamp - sample.t < 110);
    const last = g.samples[g.samples.length - 1];
    const moving = first && last && last.t > first.t && event.timeStamp - last.t < 70;
    const speed = moving ? ((last.at - first.at) / (last.t - first.t)) * 1000 : 0;
    const rest = clamp(Math.round(g.aim + Math.max(-0.6, Math.min(0.6, speed * 0.12))));
    if (prefersReducedMotion()) spring.current?.jump(rest * 100);
    else spring.current?.set(rest * 100, speed * 100);
    choose(SHADES[rest].id);
  };

  // Letting go over another lock than the one pressed would otherwise count as a click on the card.
  const click = (event: MouseEvent) => {
    if (!swallow.current) return;
    swallow.current = false;
    event.preventDefault();
    event.stopPropagation();
  };

  return (
    <fieldset className="hl-card">
      <legend className="sx-sr">Shade card: choose a hair colour</legend>
      <div
        ref={row}
        className="hl-locks"
        data-held={held || undefined}
        style={{ "--n": SHADES.length } as CSSProperties}
        onPointerDown={down}
        onPointerMove={move}
        onPointerUp={up}
        onPointerCancel={up}
        onClickCapture={click}
      >
        {SHADES.map((item, i) => (
          <label key={item.id} className="hl-lock" data-on={i === index || undefined} style={{ "--i": i } as CSSProperties}>
            {/* A radio button that is already on sends no change, so a tap on the lock that is showing is heard as a click. */}
            <input type="radio" className="sx-sr" name="hl-shade" value={item.id} checked={i === index} onChange={() => choose(item.id)} onClick={() => choose(item.id)} />
            <span className="hl-lock-tone" aria-hidden="true">
              {item.tone}
            </span>
            <span className="hl-lock-name">{item.name}</span>
            <span className="sx-sr">, {item.gloss.toLowerCase()}</span>
            <span className="hl-lock-hair" aria-hidden="true">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={`${IMG}/swatch-${item.id}.webp`} alt="" width={360} height={480} draggable={false} decoding="async" />
            </span>
          </label>
        ))}
        <span className="hl-marker" aria-hidden="true" />
      </div>
      <p className="hl-card-hint" aria-hidden="true">
        Drag along the card.
      </p>
    </fieldset>
  );
}
