"use client";

import { useEffect, useRef, useState } from "react";
import type { Section } from "@/components/SiteBar";

/**
 * The row of links at the top of a wide window. It stays there as the page scrolls: clear over the opening, a strip
 * once the page has moved under it. The link of the section being read is marked, and the mark slides from one link to
 * the next. A narrow window hides this and shows the bar with its menu instead (SiteBar).
 */
export function TopNav({ name, sections }: { name: string; sections: Section[] }) {
  const row = useRef<HTMLElement>(null);
  const [scrolled, setScrolled] = useState(false);
  const [here, setHere] = useState<string | null>(null);

  useEffect(() => {
    let frame = 0;
    const stops = [...sections.map((section) => section.href), "#contact"];
    const read = () => {
      frame = 0;
      setScrolled(window.scrollY > 8);
      // The section being read is the last one whose top has come above a line two fifths of the way down the window.
      const line = window.innerHeight * 0.4;
      let now: string | null = null;
      for (const href of stops) {
        const section = document.getElementById(href.slice(1));
        if (section && section.getBoundingClientRect().top <= line) now = href;
      }
      setHere(now);
    };
    const ask = () => {
      if (!frame) frame = requestAnimationFrame(read);
    };
    ask();
    window.addEventListener("scroll", ask, { passive: true });
    window.addEventListener("resize", ask);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", ask);
      window.removeEventListener("resize", ask);
    };
  }, [sections]);

  // The mark takes the place and the width of the marked link. It is measured again when the row changes size (the font arriving does that).
  useEffect(() => {
    const links = row.current;
    if (!links) return;
    const place = () => {
      const link = links.querySelector<HTMLElement>("a[aria-current]");
      links.toggleAttribute("data-marked", !!link);
      if (!link) return;
      links.style.setProperty("--mark-x", `${link.offsetLeft}px`);
      links.style.setProperty("--mark-w", `${link.offsetWidth}px`);
    };
    place();
    const watch = new ResizeObserver(place);
    watch.observe(links);
    return () => watch.disconnect();
  }, [here]);

  return (
    <header className="topnav" data-scrolled={scrolled || undefined}>
      <div className="topnav-in">
        <a className="topnav-name font-display" href="#top">
          {name}
        </a>
        <nav ref={row} aria-label="Sections" className="topnav-links">
          <span className="topnav-mark" aria-hidden="true" />
          {sections.map((section) => (
            <a key={section.href} href={section.href} aria-current={here === section.href ? "location" : undefined}>
              {section.label}
            </a>
          ))}
        </nav>
        <a className="topnav-cta" href="#contact" data-here={here === "#contact" || undefined}>
          Get in touch
        </a>
      </div>
    </header>
  );
}
