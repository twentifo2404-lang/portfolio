"use client";

import { malaysiaTime, useNow } from "@/components/websites/motion";
import { Roll } from "@/components/websites/parts";
import { freeAt } from "./machines";

/** "Open now" and the time at the outlets, for the top bar. */
export function OpenNow() {
  const now = useNow(1000);
  const t = now ? malaysiaTime(now) : null;
  return (
    <p className="ps-open">
      <i aria-hidden="true" />
      Open now
      <span className="ps-open-time" data-ready={t ? "" : undefined}>
        {t && (
          <>
            <span className="sx-sr">, </span>
            <Roll value={`${t.hour % 12 || 12}:${String(t.minute).padStart(2, "0")}`} /> {t.hour < 12 ? "am" : "pm"}
          </>
        )}
      </span>
    </p>
  );
}

/** How many machines are free at one outlet this second. Shows a dash until the clock is known. */
export function FreeCount({ outlet }: { outlet: number }) {
  const now = useNow(1000);
  if (!now) return <span aria-hidden="true">–</span>;
  return <Roll value={String(freeAt(Math.floor(now.getTime() / 1000), outlet))} />;
}
