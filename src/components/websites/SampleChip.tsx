"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";

/**
 * On every sample website: a strip across the top that says the business is made up, and a way back to the list.
 * Render it first inside the page's root element.
 *
 * It also answers every control marked `data-demo="…"`. Those are the buttons a real site would wire to
 * WhatsApp, a booking system or a checkout; here they show the message instead of going anywhere.
 */
export function SampleChip({ name }: { name: string }) {
  const [message, setMessage] = useState("");
  const [open, setOpen] = useState(false);
  const timer = useRef(0);

  useEffect(() => {
    const onClick = (event: MouseEvent) => {
      const target = (event.target as Element | null)?.closest<HTMLElement>("[data-demo]");
      if (!target) return;
      event.preventDefault();
      setMessage(target.dataset.demo ?? "");
      setOpen(true);
      window.clearTimeout(timer.current);
      timer.current = window.setTimeout(() => setOpen(false), 3200);
    };
    document.addEventListener("click", onClick);
    return () => {
      document.removeEventListener("click", onClick);
      window.clearTimeout(timer.current);
    };
  }, []);

  // The strip at the top says it all on arrival; the floating link only shows once that has scrolled away.
  const [away, setAway] = useState(false);
  useEffect(() => {
    const onScroll = () => setAway(window.scrollY > window.innerHeight * 0.6);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const arrow = (
    <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden="true">
      <path d="M8.5 2.5 4 7l4.5 4.5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );

  return (
    <>
      <aside className="sx-strip" aria-label="About this page">
        <Link href="/websites">{arrow} All samples</Link>
        <p>
          <strong>
            Sample website<span> by Nor Aiman Aliff</span>.
          </strong>{" "}
          <span>{name} is a made-up business.</span>
        </p>
      </aside>
      <Link className="sx-chip" href="/websites" data-show={away || undefined} tabIndex={away ? undefined : -1} aria-hidden={!away}>
        {arrow} All samples
      </Link>
      <p className="sx-toast" role="status" data-open={open || undefined}>
        {message}
      </p>
    </>
  );
}
