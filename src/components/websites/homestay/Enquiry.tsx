"use client";

import { useId, useState } from "react";
import { useNow } from "@/components/websites/motion";
import { Roll } from "@/components/websites/parts";

/**
 * The booking enquiry: an arrival date, how many nights and how many people, and what that comes to.
 * Friday and Saturday nights cost more. Nothing is sent anywhere; the button is a demo.
 */

const WEEKDAY = 380;
const WEEKEND = 480;
const DAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

const pad = (n: number) => String(n).padStart(2, "0");
const toField = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const money = (n: number) => `RM ${String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ",")}`;
const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? "" : "s"}`;

function fromField(value: string) {
  const [y, m, d] = value.split("-").map(Number);
  return y && m && d ? new Date(y, m - 1, d) : null;
}

function Stepper({ label, value, min, max, onChange }: { label: string; value: number; min: number; max: number; onChange: (next: number) => void }) {
  const id = useId();
  return (
    <div className="tb-ask-row" role="group" aria-labelledby={id}>
      <span id={id}>{label}</span>
      <span className="tb-step">
        <button type="button" aria-label={`One fewer: ${label.toLowerCase()}`} disabled={value <= min} onClick={() => onChange(value - 1)}>
          <svg viewBox="0 0 16 16" aria-hidden="true">
            <path d="M3 8h10" />
          </svg>
        </button>
        <output aria-live="polite">
          <Roll value={String(value)} />
        </output>
        <button type="button" aria-label={`One more: ${label.toLowerCase()}`} disabled={value >= max} onClick={() => onChange(value + 1)}>
          <svg viewBox="0 0 16 16" aria-hidden="true">
            <path d="M3 8h10M8 3v10" />
          </svg>
        </button>
      </span>
    </div>
  );
}

export function Enquiry() {
  const now = useNow(60_000);
  const [chosen, setChosen] = useState<string | null>(null);
  const [nights, setNights] = useState(2);
  const [guests, setGuests] = useState(4);

  // Until the visitor picks a date, suggest the coming Friday.
  const today = now ? toField(now) : "";
  const friday = now ? toField(new Date(now.getFullYear(), now.getMonth(), now.getDate() + ((5 - now.getDay() + 7) % 7 || 7))) : "";
  const arrival = chosen ?? friday;
  const first = fromField(arrival);

  let weekend = 0;
  if (first) {
    for (let i = 0; i < nights; i++) {
      const day = new Date(first.getFullYear(), first.getMonth(), first.getDate() + i).getDay();
      if (day === 5 || day === 6) weekend++;
    }
  }
  const weekday = nights - weekend;
  const total = weekend * WEEKEND + weekday * WEEKDAY;

  const parts = [weekend ? `${plural(weekend, "weekend night")} at RM ${WEEKEND}` : "", weekday ? `${plural(weekday, "weekday night")} at RM ${WEEKDAY}` : ""].filter(Boolean);
  const summary = first ? `${parts.join(" and ")}. Breakfast is included.` : "Pick an arrival date for the exact price. Until then this is the weekday rate.";
  const when = first ? `${DAYS[first.getDay()]} ${first.getDate()} ${MONTHS[first.getMonth()]}` : "dates still open";

  return (
    <form className="tb-ask" onSubmit={(e) => e.preventDefault()} aria-labelledby="tb-ask-title">
      <h3 id="tb-ask-title">Check your dates</h3>

      <div className="tb-ask-row">
        <label htmlFor="tb-arrive">Arriving</label>
        <input id="tb-arrive" type="date" value={arrival} min={today || undefined} onChange={(e) => setChosen(e.target.value)} />
      </div>
      <Stepper label="Nights" value={nights} min={2} max={14} onChange={setNights} />
      <Stepper label="Guests" value={guests} min={1} max={8} onChange={setGuests} />

      <div className="tb-ask-sum">
        <p className="tb-total">
          <Roll value={money(total)} />
        </p>
        <p>{summary}</p>
      </div>

      <button
        type="button"
        className="tb-btn tb-btn-wide"
        data-demo={`On a real site this opens WhatsApp with "${plural(nights, "night")} from ${when}, ${plural(guests, "guest")}" ready to send to the owner.`}
      >
        Ask on WhatsApp
      </button>
      <p className="tb-ask-fine">Nothing is charged here. We reply with the house rules and ask for a RM 200 deposit by bank transfer.</p>
    </form>
  );
}
