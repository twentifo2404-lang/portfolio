"use client";

import { useEffect, useState } from "react";
import { BookShade } from "./BookShade";
import { IMG, SHADES } from "./data";
import { useSalon } from "./Salon";

/**
 * Once the hero has gone by, a slim bar stays at the top with the shade card folded small. The colour of everything
 * below still follows the hair, so it can still be changed from here.
 */
export function Bar() {
  const { shade, choose } = useSalon();
  const [shown, setShown] = useState(false);

  // Out while the whole hero is above the top of the screen, however the page got there.
  useEffect(() => {
    const hero = document.getElementById("card");
    if (!hero) return;
    const io = new IntersectionObserver(([entry]) => setShown(!entry.isIntersecting && entry.boundingClientRect.top < 0));
    io.observe(hero);
    return () => io.disconnect();
  }, []);

  return (
    <div className="hl-bar" data-show={shown || undefined} inert={!shown}>
      <a className="hl-bar-name" href="#top" aria-label="Helai, back to the shade card">
        Helai
      </a>
      <fieldset className="hl-bar-card">
        <legend className="sx-sr">Hair colour</legend>
        {SHADES.map((item) => (
          <label key={item.id} data-on={item === shade || undefined} title={item.name}>
            <input type="radio" className="sx-sr" name="hl-bar-shade" value={item.id} checked={item === shade} onChange={() => choose(item.id)} />
            <span className="sx-sr">{item.name}</span>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={`${IMG}/swatch-${item.id}.webp`} alt="" width={360} height={480} draggable={false} decoding="async" />
          </label>
        ))}
      </fieldset>
      <BookShade className="hl-btn-slim" />
    </div>
  );
}
