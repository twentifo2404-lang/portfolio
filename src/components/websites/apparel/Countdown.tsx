"use client";

import { malaysiaTime, useNow } from "@/components/websites/motion";
import { Roll } from "@/components/websites/parts";

/** Seconds until the next Friday, 9 pm, on a clock in Kuala Lumpur. */
function secondsToDrop(now: Date) {
  const t = malaysiaTime(now);
  const days = (5 - t.weekday + 7) % 7;
  let left = days * 86_400 + 21 * 3600 - (t.hour * 3600 + t.minute * 60 + t.second);
  if (left <= 0) left += 7 * 86_400;
  return left;
}

const two = (n: number) => String(n).padStart(2, "0");
const count = (n: number, unit: string) => `${n} ${unit}${n === 1 ? "" : "s"}`;

/** One fine line that counts down to the drop. Until the visitor's clock is known it shows dashes, never a guess. */
export function Countdown() {
  const now = useNow(1000);
  const left = now ? secondsToDrop(now) : null;
  const d = left === null ? 0 : Math.floor(left / 86_400);
  const h = left === null ? 0 : Math.floor(left / 3600) % 24;
  const m = left === null ? 0 : Math.floor(left / 60) % 60;
  const s = left === null ? 0 : left % 60;
  const parts: [string, string][] = [
    [left === null ? "--" : two(d), "d"],
    [left === null ? "--" : two(h), "h"],
    [left === null ? "--" : two(m), "m"],
    [left === null ? "--" : two(s), "s"],
  ];

  return (
    <p className="sg-count">
      <span>Drop 07 lands Friday, 9 pm</span>
      <span className="sx-sr">{left === null ? "" : `, in ${count(d, "day")}, ${count(h, "hour")} and ${count(m, "minute")}.`}</span>
      <span className="sg-count-left" aria-hidden="true">
        {parts.map(([value, unit]) => (
          <Roll key={unit} value={`${value}${unit}`} />
        ))}
      </span>
    </p>
  );
}
