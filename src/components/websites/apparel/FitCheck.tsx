"use client";

import Link from "next/link";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import { bag, flyToBag } from "@/components/websites/apparel/bag-store";
import { createSpring, prefersReducedMotion } from "@/components/websites/motion";
import { Photo, Roll } from "@/components/websites/parts";

export type Piece = { id: string; name: string; price: number; img: string; size: string };
export type Look = {
  id: string;
  name: string;
  line: string;
  photo: string;
  /** What he has on, to finish the sentence "The model is wearing ...". */
  wearing: string;
  /** The pieces from the drop, each in the size he wears. */
  pieces: Piece[];
  /** What he has on that is not for sale. */
  own?: string;
};

/**
 * One model, photographed in the same pose on the same spot in every look, so the photographs lie exactly over
 * one another. Sliding uncovers the next look across him from the left, along a cut that leans at the label's
 * six degrees: part-way, he is wearing half of each.
 *
 * The slider is a position counted in looks: 0 is the first look, 1.5 is halfway between the second and third.
 * The stylesheet works out every cut from that one number. It can be moved three ways: drag the knob on the rail,
 * drag across the photograph, or pick a look by name (which is also how the keyboard does it).
 */

const pad = (n: number) => String(n).padStart(2, "0");
/** A cut starts clear of one edge of the photograph and ends clear of the other: 1.18 widths in all. */
const TRAVEL = 1.18;
/** Looks a second. A drag let go faster than this carries on to the next look. */
const FLICK = 0.5;

export function FitCheck({ looks, model, shop }: { looks: Look[]; model: { name: string; fit: string }; shop: { href: string; label: string }[] }) {
  const root = useRef<HTMLDivElement>(null);
  const photo = useRef<HTMLDivElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const thumbs = useRef(new Map<string, HTMLElement>());
  const control = useRef<{ go: (look: number) => void } | null>(null);
  const timers = useRef<number[]>([]);
  const [look, setLook] = useState(0);
  const [held, setHeld] = useState(false);
  const [added, setAdded] = useState(false);
  const count = looks.length;
  const current = looks[look];
  const total = current.pieces.reduce((sum, piece) => sum + piece.price, 0);

  useEffect(() => {
    const el = root.current;
    const shot = photo.current;
    const rail = track.current;
    if (!el || !shot || !rail) return;
    const last = count - 1;
    const clamp = (value: number) => Math.max(0, Math.min(last, value));

    let position = 0;
    let shown = 0;
    let grip: null | { on: "photo" | "rail"; x: number; from: number; aim: number; caught: boolean } = null;
    let samples: { t: number; at: number }[] = [];
    let touched = false;

    // The spring works in hundredths of a look, so that it comes to rest within a hair of the look itself.
    const spring = createSpring(
      (value) => {
        position = clamp(value / 100);
        el.style.setProperty("--p", position.toFixed(4));
        if (!grip) return;
        if (grip.on === "rail" && Math.abs(position - grip.aim) < 0.03) grip.caught = true;
        // While it is being dragged, the words beside the photograph follow whichever look is mostly showing.
        const nearest = Math.round(position);
        if (nearest !== shown) {
          shown = nearest;
          setLook(nearest);
        }
      },
      { stiffness: 170, damping: 26 },
    );

    const onRail = (clientX: number) => {
      const box = rail.getBoundingClientRect();
      return clamp(((clientX - box.left) / box.width) * count - 0.5);
    };
    const follow = (event: PointerEvent) => {
      if (!grip) return;
      if (grip.on === "photo") {
        // The cut moves as far as the finger does, so it keeps pace with it across the photograph.
        const width = shot.getBoundingClientRect().width;
        spring.jump(clamp(grip.from + (event.clientX - grip.x) / (width * TRAVEL)) * 100);
      } else {
        // The knob runs to where it was pressed, and from then on stays under the finger.
        grip.aim = onRail(event.clientX);
        if (grip.caught) spring.jump(grip.aim * 100);
        else spring.set(grip.aim * 100);
      }
      samples.push({ t: event.timeStamp, at: grip.on === "photo" ? position : grip.aim });
      if (samples.length > 6) samples.shift();
    };

    const press = (on: "photo" | "rail") => (event: PointerEvent) => {
      if (grip || event.button > 0) return;
      touched = true;
      spring.stop();
      grip = { on, x: event.clientX, from: position, aim: position, caught: false };
      samples = [];
      (on === "photo" ? shot : rail).setPointerCapture(event.pointerId);
      setHeld(true);
      follow(event);
    };
    const release = (event: PointerEvent) => {
      if (!grip) return;
      const end = grip.on === "photo" ? position : grip.aim;
      // How fast it was going over its last tenth of a second. A finger that had stopped is not a flick.
      const first = samples.find((sample) => event.timeStamp - sample.t < 110);
      const lastSample = samples[samples.length - 1];
      const moving = first && lastSample && event.timeStamp - lastSample.t < 70 && lastSample.t > first.t;
      const speed = moving ? ((lastSample.at - first.at) / (lastSample.t - first.t)) * 1000 : 0;
      let rest = Math.round(end);
      if (speed > FLICK) rest = Math.ceil(end - 0.02);
      if (speed < -FLICK) rest = Math.floor(end + 0.02);
      rest = clamp(rest);
      grip = null;
      shown = rest;
      setLook(rest);
      setHeld(false);
      spring.set(rest * 100, speed * 100);
    };

    const pressPhoto = press("photo");
    const pressRail = press("rail");
    const targets: [HTMLElement, (event: PointerEvent) => void][] = [
      [shot, pressPhoto],
      [rail, pressRail],
    ];
    for (const [target, down] of targets) {
      target.addEventListener("pointerdown", down);
      target.addEventListener("pointermove", follow);
      target.addEventListener("pointerup", release);
      target.addEventListener("pointercancel", release);
    }

    control.current = {
      go: (next) => {
        touched = true;
        shown = next;
        if (prefersReducedMotion()) spring.jump(next * 100);
        else spring.set(next * 100);
      },
    };

    // Once, soon after the page opens: the cut leans in over him and goes back, to show that the photograph moves.
    const hint: number[] = [];
    if (!prefersReducedMotion()) {
      hint.push(
        window.setTimeout(() => {
          if (!touched) spring.set(40);
        }, 1700),
        window.setTimeout(() => {
          if (!touched) spring.set(0);
        }, 2500),
      );
    }

    return () => {
      for (const [target, down] of targets) {
        target.removeEventListener("pointerdown", down);
        target.removeEventListener("pointermove", follow);
        target.removeEventListener("pointerup", release);
        target.removeEventListener("pointercancel", release);
      }
      hint.forEach((id) => window.clearTimeout(id));
      spring.stop();
      control.current = null;
    };
  }, [count]);

  useEffect(() => {
    const pending = timers.current;
    return () => pending.forEach((id) => window.clearTimeout(id));
  }, []);

  const pick = (next: number) => {
    setLook(next);
    control.current?.go(next);
  };

  // Every piece of the look goes to the bag, each thrown from its own photo a beat after the one before.
  const addLook = () => {
    current.pieces.forEach((piece, i) => {
      const land = () => bag.add(piece);
      const from = thumbs.current.get(piece.id);
      timers.current.push(
        window.setTimeout(() => {
          if (from) flyToBag(from, piece.img, land);
          else land();
        }, i * 130),
      );
    });
    setAdded(true);
    timers.current.push(window.setTimeout(() => setAdded(false), 1900));
  };

  return (
    <>
      <div ref={root} className="sg-fit-stage" data-held={held || undefined} style={{ "--n": count, "--p": 0 } as CSSProperties}>
        <div ref={photo} className="sg-fit-photo">
          {looks.map((item, i) => (
            <div key={item.id} className="sg-fit-layer" style={{ "--i": i } as CSSProperties} aria-hidden={i !== look || undefined}>
              {/* Covered photographs are not fetched by a browser on its own, and all four are wanted at once. */}
              <Photo src={item.photo} alt={i === look ? `${model.name}, the model, standing square to the camera in ${item.wearing}` : ""} width={1024} height={1536} eager />
            </div>
          ))}
          {looks.slice(1).map((item, i) => (
            <span key={item.id} className="sg-fit-cut" style={{ "--i": i + 1 } as CSSProperties} aria-hidden="true" />
          ))}
        </div>

        <fieldset className="sg-fit-rail">
          <legend className="sx-sr">The look {model.name} is wearing</legend>
          <div ref={track} className="sg-fit-track" aria-hidden="true">
            <span className="sg-fit-line" />
            <span className="sg-fit-fill" />
            <span className="sg-fit-knob">
              <svg width="18" height="10" viewBox="0 0 18 10" fill="none">
                <path d="M5 1 1 5l4 4M13 1l4 4-4 4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="square" />
              </svg>
            </span>
          </div>
          <div className="sg-fit-stops">
            {looks.map((item, i) => (
              <label key={item.id} className="sg-fit-stop" data-on={i === look || undefined}>
                <input type="radio" className="sx-sr" name="sg-fit-look" value={item.id} checked={i === look} onChange={() => pick(i)} />
                <span className="sg-fit-no">{pad(i + 1)}</span>
                {item.name}
              </label>
            ))}
          </div>
        </fieldset>
      </div>

      <div className="sg-fit-info">
        <p className="sx-sr" role="status">
          Look {look + 1} of {count}, {current.name}: {current.wearing}. RM {total} for the pieces from the drop.
        </p>
        <p className="sg-fit-count" aria-hidden="true">
          Look <Roll value={pad(look + 1)} /> / {pad(count)}
        </p>
        <h2 className="sg-fit-name">
          <span key={current.id}>{current.name}</span>
        </h2>
        <p className="sg-fit-line-about">
          <span key={current.id}>{current.line}</span>
        </p>

        <ul className="sg-fit-pieces">
          {current.pieces.map((piece, i) => (
            <li key={`${current.id}-${piece.id}`} style={{ "--i": i } as CSSProperties}>
              <span
                className="sg-fit-thumb"
                ref={(node) => {
                  if (node) thumbs.current.set(piece.id, node);
                  else thumbs.current.delete(piece.id);
                }}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={piece.img} alt="" width={104} height={104} loading="lazy" decoding="async" draggable={false} />
              </span>
              <span className="sg-fit-piece">{piece.name}</span>
              <span className="sg-fit-size">{piece.size.length > 3 ? piece.size : `Size ${piece.size}`}</span>
              <span className="sg-fit-price">RM {piece.price}</span>
            </li>
          ))}
          {current.own && (
            <li key={`${current.id}-own`} className="sg-fit-own" style={{ "--i": current.pieces.length } as CSSProperties}>
              {current.own}
            </li>
          )}
        </ul>

        <p className="sg-fit-total">
          <span>The pieces in this look</span>
          <strong>
            RM <Roll value={String(total)} />
          </strong>
        </p>
        <button type="button" className="sg-btn sg-btn-wide sg-fit-add" onClick={addLook} data-added={added || undefined}>
          <span className="sg-add-a">Add the look to bag</span>
          <span className="sg-add-b" aria-hidden={!added}>
            In the bag
          </span>
        </button>
        <p className="sg-fit-model">{model.fit}</p>
        <p className="sg-fit-more">
          {shop.map((link) => (
            <Link key={link.href} className="sg-link" href={link.href}>
              {link.label}
            </Link>
          ))}
        </p>
      </div>
    </>
  );
}
