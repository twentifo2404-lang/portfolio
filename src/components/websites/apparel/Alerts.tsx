"use client";

import { useEffect, useId, useRef, useState, type FormEvent } from "react";
import { createSpring, malaysiaTime, prefersReducedMotion, useNow } from "@/components/websites/motion";

/** The drop-alert sign-up. A sample: it checks the address and says so, and sends nothing anywhere. */
export function DropAlert() {
  const id = useId();
  const [email, setEmail] = useState("");
  const [state, setState] = useState<"idle" | "error" | "done">("idle");

  const submit = (event: FormEvent) => {
    event.preventDefault();
    setState(/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim()) ? "done" : "error");
  };

  return (
    <form className="sg-alert" onSubmit={submit} noValidate data-state={state}>
      <label htmlFor={id}>Email address</label>
      <div className="sg-alert-row">
        <input
          id={id}
          type="email"
          inputMode="email"
          autoComplete="email"
          placeholder="you@example.com"
          value={email}
          onChange={(event) => {
            setEmail(event.target.value);
            if (state !== "idle") setState("idle");
          }}
          aria-invalid={state === "error"}
          aria-describedby={`${id}-note`}
        />
        <button type="submit" className="sg-btn">
          Send me the alert
        </button>
      </div>
      <p id={`${id}-note`} className="sg-alert-note" role="status">
        {state === "error"
          ? "That does not look like an email address. Check it for a typo and try again."
          : state === "done"
            ? "You would be on the list now. This is a sample site, so nothing was sent or saved."
            : "One email the night before each drop. This is a sample site: nothing is sent or saved."}
      </p>
    </form>
  );
}

export type Stop = { after: number; days: number; soon: string; place: string; where: string; detail: string; photo: string };

function dayParts(date: Date) {
  const parts = new Intl.DateTimeFormat("en-GB", { timeZone: "Asia/Kuala_Lumpur", weekday: "short", day: "numeric", month: "short" }).formatToParts(date);
  const get = (type: string) => parts.find((p) => p.type === type)?.value ?? "";
  return { day: `${get("weekday")} ${get("day")}`, month: get("month") };
}

/** "Sat 9 Jan", or for a weekend "Sat 9 and Sun 10 Jan" (the month is said twice only when it changes overnight). */
function whenLabel(first: Date, days: number) {
  const a = dayParts(first);
  if (days === 1) return `${a.day} ${a.month}`;
  const b = dayParts(new Date(first.getTime() + 86_400_000));
  return a.month === b.month ? `${a.day} and ${b.day} ${b.month}` : `${a.day} ${a.month} and ${b.day} ${b.month}`;
}

/**
 * Where the stall will be. The dates are worked out from today (the coming Saturday, then two and four
 * weeks on) so this made-up calendar never goes stale; before the clock is known it says "this weekend".
 *
 * With a mouse, pointing at a stop brings up a lookbook photo shot at that kind of place. It trails the
 * pointer on springs and leans as it moves. On touch screens each row shows its photo small.
 */
export function Stops({ stops }: { stops: Stop[] }) {
  const now = useNow(30 * 60_000);
  const saturday = now ? now.getTime() + (((6 - malaysiaTime(now).weekday + 7) % 7) || 7) * 86_400_000 : null;
  const zone = useRef<HTMLDivElement>(null);
  const card = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState<number | null>(null);

  useEffect(() => {
    const el = zone.current;
    const peek = card.current;
    if (!el || !peek || !window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;

    const still = prefersReducedMotion();
    let x = 0;
    let y = 0;
    let lean = 0;
    const draw = () => {
      peek.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) rotate(${lean.toFixed(2)}deg)`;
    };
    const sx = createSpring(
      (value) => {
        x = value;
        draw();
      },
      { stiffness: 170, damping: 22 },
    );
    // True while the photo is being put straight at the pointer, so that jump is not read as speed.
    let jumping = false;
    const sy = createSpring(
      (value) => {
        lean = still || jumping ? 0 : Math.max(-6, Math.min(6, (value - y) * 0.5));
        y = value;
        draw();
      },
      { stiffness: 170, damping: 22 },
    );
    let placed = false;

    const move = (event: PointerEvent) => {
      const row = (event.target as Element).closest<HTMLElement>("[data-stop]");
      setActive(row ? Number(row.dataset.stop) : null);
      // The photo keeps to the empty column down the right of the list, so it never covers the words
      // being read. It follows the pointer up and down, and drifts a little from side to side.
      const w = peek.offsetWidth;
      const h = peek.offsetHeight;
      const box = el.getBoundingClientRect();
      const tx = box.right - w + (event.clientX - (box.left + box.width / 2)) * 0.03;
      // Up and down it stays between the first rule of the list and the last, and inside the window.
      const low = Math.max(8, box.top + 8);
      const high = Math.max(low, Math.min(window.innerHeight - h - 8, box.bottom - h - 8));
      const ty = Math.max(low, Math.min(high, event.clientY - h * 0.5));
      if (!placed || still) {
        placed = true;
        jumping = true;
        sx.jump(tx);
        sy.jump(ty);
        jumping = false;
      } else {
        sx.set(tx);
        sy.set(ty);
      }
    };
    const leave = () => {
      setActive(null);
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
    <div ref={zone} className="sg-stops-zone">
      <ol className="sg-stops">
        {stops.map((stop, i) => (
          <li key={stop.place} data-stop={i}>
            <p className="sg-stop-when">{saturday === null ? stop.soon : whenLabel(new Date(saturday + stop.after * 86_400_000), stop.days)}</p>
            <div className="sg-stop-what">
              <h3>{stop.place}</h3>
              <p>
                {stop.where}. {stop.detail}
              </p>
            </div>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img className="sg-stop-thumb" src={stop.photo} alt="" width={1000} height={1500} loading="lazy" decoding="async" />
          </li>
        ))}
      </ol>
      <div ref={card} className="sg-peek" data-open={active !== null || undefined} aria-hidden="true">
        <div className="sg-peek-frame">
          {/* Not lazy: hidden behind a clip they would never load, and the lookbook has fetched them already. */}
          {stops.map((stop, i) => (
            // eslint-disable-next-line @next/next/no-img-element
            <img key={stop.place} src={stop.photo} alt="" width={1000} height={1500} decoding="async" data-on={i === active || undefined} />
          ))}
        </div>
      </div>
    </div>
  );
}
