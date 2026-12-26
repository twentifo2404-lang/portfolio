"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import { EmailLink, WhatsAppLink } from "@/components/Contact";

export type Section = { href: string; label: string };

/**
 * The top bar on a phone or a narrow window, where the full row of links has no room: the name, a way to get in touch
 * and a menu of the page's sections. A wide window hides it and shows the row of links instead.
 */
export function SiteBar({ name, sections, hello }: { name: string; sections: Section[]; hello: string }) {
  const sheet = useRef<HTMLDialogElement>(null);
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  // Clear over the opening section, solid once the page has moved under it.
  useEffect(() => {
    const check = () => setScrolled(window.scrollY > 8);
    check();
    window.addEventListener("scroll", check, { passive: true });
    return () => window.removeEventListener("scroll", check);
  }, []);

  // A window widened to where the bar is hidden takes an open menu with it.
  useEffect(() => {
    const wide = window.matchMedia("(min-width: 960px)");
    const shut = () => {
      if (wide.matches) sheet.current?.close();
    };
    wide.addEventListener("change", shut);
    return () => wide.removeEventListener("change", shut);
  }, []);

  return (
    <>
      <header className="bar" data-scrolled={scrolled ? "" : undefined}>
        <a className="bar-name font-display" href="#top">
          {name}
        </a>
        <a className="bar-cta" href="#contact">
          Get in touch
        </a>
        <button
          type="button"
          className="bar-menu"
          aria-label="Menu"
          aria-haspopup="dialog"
          aria-expanded={open}
          onClick={() => {
            sheet.current?.showModal();
            setOpen(true);
          }}
        >
          <span className="bar-lines" aria-hidden="true">
            <i />
            <i />
          </span>
        </button>
      </header>

      <dialog
        ref={sheet}
        className="menu-sheet"
        aria-label="Menu"
        onClose={() => setOpen(false)}
        // Every link in the menu leads to somewhere on the page behind it, so following one closes the menu.
        onClick={(e) => {
          if ((e.target as Element).closest("a")) e.currentTarget.close();
        }}
      >
        <div className="menu-top">
          <span className="bar-name font-display">{name}</span>
          <button type="button" className="bar-menu" aria-label="Close the menu" onClick={() => sheet.current?.close()}>
            <span className="bar-lines bar-lines-x" aria-hidden="true">
              <i />
              <i />
            </span>
          </button>
        </div>
        <nav aria-label="Sections">
          <ul className="menu-links">
            {sections.map((section, i) => (
              <li key={section.href} style={{ "--i": i } as CSSProperties}>
                <a href={section.href}>{section.label}</a>
              </li>
            ))}
          </ul>
        </nav>
        <div className="menu-foot">
          <WhatsAppLink message={hello} className="wa-btn">
            WhatsApp me
          </WhatsAppLink>
          <EmailLink className="menu-mail">Email me</EmailLink>
        </div>
      </dialog>
    </>
  );
}
