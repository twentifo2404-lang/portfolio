"use client";

import { useNow } from "@/components/websites/motion";
import { openState } from "./clock";

/** Says when the studio opens or closes next. Until the clock is known it gives the plain hours, never a guess. */
export function OpenNow({ className }: { className?: string }) {
  const now = useNow(30_000);
  return <p className={className}>{now ? openState(now).text : "Tuesday to Sunday"}</p>;
}

const ROWS = [
  { days: [2, 3, 4, 5], label: "Tuesday to Friday", hours: "11 am to 8 pm" },
  { days: [6, 0], label: "Saturday and Sunday", hours: "10 am to 7 pm" },
  { days: [1], label: "Monday", hours: "Closed" },
];

/** The opening hours, with today's line marked. */
export function HoursTable() {
  const now = useNow(60_000);
  const today = now ? openState(now).weekday : -1;
  return (
    <table className="hl-hours">
      <caption className="sx-sr">Opening hours</caption>
      <tbody>
        {ROWS.map((row) => (
          <tr key={row.label} data-today={row.days.includes(today) || undefined}>
            <th scope="row">{row.label}</th>
            <td>{row.hours}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
