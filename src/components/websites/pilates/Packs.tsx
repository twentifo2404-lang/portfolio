"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import { createSpring, prefersReducedMotion } from "@/components/websites/motion";
import { Roll } from "@/components/websites/parts";
import { PACKS } from "./data";

/**
 * Prices, as a carriage on a rail with four stops: one class, five, ten, twenty. Slide it and the total and
 * the price of each class roll to the new figures. The stops are radio buttons, so the arrow keys work too.
 */

const money = (value: number) => String(value).replace(/\B(?=(\d{3})+(?!\d))/g, ",");
const START = 2;

export function Packs() {
  const root = useRef<HTMLDivElement>(null);
  const rail = useRef<HTMLDivElement>(null);
  const control = useRef<{ go: (pack: number) => void } | null>(null);
  const [pack, setPack] = useState(START);
  const [held, setHeld] = useState(false);
  const count = PACKS.length;
  const current = PACKS[pack];
  const each = Math.round(current.total / current.classes);

  useEffect(() => {
    const el = root.current;
    const track = rail.current;
    if (!el || !track) return;
    const last = count - 1;
    const clamp = (value: number) => Math.max(0, Math.min(last, value));
    let position = START;
    let shown = START;
    let grip: null | { aim: number; caught: boolean } = null;

    // In hundredths of a stop, so the carriage comes to rest exactly on it.
    const spring = createSpring(
      (value) => {
        position = clamp(value / 100);
        el.style.setProperty("--k", position.toFixed(4));
        if (!grip) return;
        if (Math.abs(position - grip.aim) < 0.03) grip.caught = true;
        const nearest = Math.round(position);
        if (nearest !== shown) {
          shown = nearest;
          setPack(nearest);
        }
      },
      { stiffness: 190, damping: 27 },
    );
    spring.jump(START * 100);

    const where = (clientX: number) => {
      const box = track.getBoundingClientRect();
      return clamp(((clientX - box.left) / box.width) * count - 0.5);
    };
    const follow = (event: PointerEvent) => {
      if (!grip) return;
      // The carriage runs to where it was pressed, and from then on stays under the finger.
      grip.aim = where(event.clientX);
      if (grip.caught) spring.jump(grip.aim * 100);
      else spring.set(grip.aim * 100);
    };
    const press = (event: PointerEvent) => {
      if (grip || event.button > 0) return;
      spring.stop();
      grip = { aim: position, caught: false };
      track.setPointerCapture(event.pointerId);
      setHeld(true);
      follow(event);
    };
    const release = () => {
      if (!grip) return;
      const rest = clamp(Math.round(grip.aim));
      grip = null;
      shown = rest;
      setPack(rest);
      setHeld(false);
      spring.set(rest * 100);
    };
    track.addEventListener("pointerdown", press);
    track.addEventListener("pointermove", follow);
    track.addEventListener("pointerup", release);
    track.addEventListener("pointercancel", release);

    control.current = {
      go: (next) => {
        shown = next;
        if (prefersReducedMotion()) spring.jump(next * 100);
        else spring.set(next * 100);
      },
    };

    return () => {
      track.removeEventListener("pointerdown", press);
      track.removeEventListener("pointermove", follow);
      track.removeEventListener("pointerup", release);
      track.removeEventListener("pointercancel", release);
      spring.stop();
      control.current = null;
    };
  }, [count]);

  const pick = (next: number) => {
    setPack(next);
    control.current?.go(next);
  };

  return (
    <div ref={root} className="ln-packs" data-held={held || undefined} style={{ "--n": count, "--k": START } as CSSProperties}>
      <fieldset className="ln-pack-rail">
        <legend className="sx-sr">How many classes to buy</legend>
        <div ref={rail} className="ln-pack-track" aria-hidden="true">
          <span className="ln-pack-line" />
          <span className="ln-pack-knob">
            <svg width="18" height="10" viewBox="0 0 18 10" fill="none">
              <path d="M5 1 1 5l4 4M13 1l4 4-4 4" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </span>
        </div>
        <div className="ln-pack-stops">
          {PACKS.map((item, i) => (
            <label key={item.classes} className="ln-pack-stop" data-on={i === pack || undefined}>
              <input type="radio" className="sx-sr" name="ln-pack" value={item.classes} checked={i === pack} onChange={() => pick(i)} />
              <span className="ln-pack-count">{item.classes}</span>
              <span className="ln-pack-word">{item.classes === 1 ? "class" : "classes"}</span>
            </label>
          ))}
        </div>
      </fieldset>

      <div className="ln-pack-read">
        <p className="sx-sr" role="status">
          {current.classes} {current.classes === 1 ? "class" : "classes"}: RM {money(current.total)}, RM {each} a class. {current.valid}.
        </p>
        <p className="ln-pack-total" aria-hidden="true">
          <span className="ln-pack-rm">RM</span>
          <Roll value={money(current.total)} />
        </p>
        <dl className="ln-pack-facts" aria-hidden="true">
          <div>
            <dt>Each class</dt>
            <dd>
              RM <Roll value={String(each)} />
            </dd>
          </div>
          <div>
            <dt>Good for</dt>
            <dd>
              <span key={current.classes}>{current.valid.replace(/^Use (it|them) within /, "")}</span>
            </dd>
          </div>
        </dl>
        <p className="ln-pack-note">
          <span key={current.classes}>{current.note}</span>
        </p>
        <button type="button" className="ln-btn" data-demo={`On a real site this goes to payment for ${current.classes === 1 ? "one class" : `the pack of ${current.classes}`}: online banking, card or e-wallet.`}>
          Buy {current.classes === 1 ? "one class" : `${current.classes} classes`}
        </button>
      </div>
    </div>
  );
}
