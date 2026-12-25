"use client";

import { useSalon } from "./Salon";

/** Books the shade that is chosen. In the top row on a wide screen, under the card on a narrow one, and in the bar. */
export function BookShade({ className }: { className?: string }) {
  const { shade } = useSalon();
  return (
    <a className={`hl-btn${className ? ` ${className}` : ""}`} href="#visit" data-demo={`On a real site this opens WhatsApp with “${shade.name}, ${shade.chair}” filled in.`}>
      Book {shade.name}
    </a>
  );
}
