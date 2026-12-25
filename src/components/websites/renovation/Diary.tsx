"use client";

import { useNow } from "@/components/websites/motion";
import { Photo } from "@/components/websites/parts";
import { addDays, klToday, lastHandover, sayDate } from "./dates";
import { diary, IMG, JOB } from "./data";

/**
 * The site diary of the kitchen on the sheet: what its owner was sent on six of the working days, with the photograph.
 * The dates are real ones, counted back from the Friday just gone as if that had been handover day.
 */
export function Diary() {
  const now = useNow(60000);
  const began = now ? addDays(lastHandover(klToday(now)), 1 - JOB.days) : null;

  return (
    <ol className="sp-diary">
      {diary.map((entry) => (
        <li key={entry.day}>
          <Photo src={`${IMG}/${entry.photo}.webp`} alt={entry.alt} width={480} height={360} />
          <p className="sp-diary-when">
            <span>Day {entry.day}</span>
            {/* Weekends count, so day 1 is the Monday the job began and day 8 the Monday after. */}
            <time dateTime={began ? addDays(began, entry.day - 1).toISOString().slice(0, 10) : undefined}>{began ? sayDate(addDays(began, entry.day - 1), false) : ""}</time>
          </p>
          <p className="sp-diary-text">{entry.text}</p>
        </li>
      ))}
    </ol>
  );
}
