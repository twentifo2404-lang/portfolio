"use client";

import { X } from "lucide-react";
import { useEffect, useRef, useState, type ReactNode } from "react";

export type Chapter = {
  href: string;
  label: string;
  /** The id of the part of the page this link stands for: it is marked while that part is being read. */
  part: string;
};

/**
 * The bar across the top. On a wide screen it is a row of links, and the one for the part being read is marked. On a
 * narrow one the row gives way to a Menu button, which opens the same links large, like a film's chapter list, with
 * the ways to get in touch under them.
 */
export function Chapters({ name, chapters, children }: { name: string; chapters: Chapter[]; children: ReactNode }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [reading, setReading] = useState<string | null>(null);

  useEffect(() => {
    // A part is being read while it crosses a line just above the middle of the screen.
    const seen = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) if (entry.isIntersecting) setReading(entry.target.id);
      },
      { rootMargin: "-45% 0px -55% 0px" },
    );
    for (const id of [...chapters.map((c) => c.part), "contact"]) {
      const part = document.getElementById(id);
      if (part) seen.observe(part);
    }
    return () => seen.disconnect();
  }, [chapters]);

  return (
    <header className="cn-top">
      <a href="#top" className="cn-name">
        {name}
      </a>
      <nav aria-label="Sections">
        {chapters.map((c) => (
          <a key={c.href} href={c.href} aria-current={reading === c.part ? "true" : undefined}>
            {c.label}
          </a>
        ))}
      </nav>
      <button type="button" className="cn-menu-btn" aria-haspopup="dialog" onClick={() => dialog.current?.showModal()}>
        Menu
      </button>
      <a href="#contact" className="cn-top-cta">
        Get in touch
      </a>

      <dialog
        ref={dialog}
        className="cn-dialog cn-menu"
        aria-label="Menu"
        onClick={(e) => {
          // Choosing anything closes the menu, and so does a press on the dark around the list.
          const on = e.target as HTMLElement;
          if (on === e.currentTarget || on.classList.contains("cn-menu-in") || on.closest("a")) e.currentTarget.close();
        }}
      >
        <div className="cn-menu-in">
          <button type="button" className="cn-x" aria-label="Close" onClick={() => dialog.current?.close()}>
            <X size={22} />
          </button>
          <nav aria-label="Sections">
            {chapters.map((c) => (
              <a key={c.href} href={c.href} aria-current={reading === c.part ? "true" : undefined}>
                {c.label}
              </a>
            ))}
            <a href="#contact" aria-current={reading === "contact" ? "true" : undefined}>
              Contact
            </a>
          </nav>
          <div className="cn-menu-foot">{children}</div>
        </div>
      </dialog>
    </header>
  );
}
