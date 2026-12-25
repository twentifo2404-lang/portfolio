"use client";

import { useNow } from "@/components/websites/motion";
import { handoverDay, klToday, nextStart, sayDate } from "./dates";

/**
 * The promise, with today's dates in it: sign this week, and this is the Monday we start and the Friday the keys come
 * back. Drawn as a dimension line over the photograph below it, because here the length of the picture is time.
 * Before the page knows the date it says the same thing without one.
 */
export function StartSpan({ weeks = 8 }: { weeks?: number }) {
  const now = useNow(60000);
  const start = now ? nextStart(klToday(now)) : null;
  const end = start ? handoverDay(start, weeks) : null;

  return (
    <div className="sp-span" data-live={start ? "" : undefined}>
      <p>
        <span>Sign this week, start</span>
        <strong>{start ? <time dateTime={start.toISOString().slice(0, 10)}>{sayDate(start, false)}</time> : "on a Monday"}</strong>
      </p>
      <p>
        <span>Keys back</span>
        <strong>{end ? <time dateTime={end.toISOString().slice(0, 10)}>{sayDate(end, false)}</time> : "on a Friday"}</strong>
      </p>
      <p className="sp-span-line">
        <span>{weeks} weeks</span>
      </p>
    </div>
  );
}
