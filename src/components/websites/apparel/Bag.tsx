"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { bag, useBag } from "@/components/websites/apparel/bag-store";
import { prefersReducedMotion } from "@/components/websites/motion";
import { Roll } from "@/components/websites/parts";

/** The bag button that stays in the top corner, and the list that drops down from it. */

const ringgit = (value: number) => `RM ${value}`;
/** "size M", or "one size" for the cap and the tote. */
const sizeWords = (size: string) => (size.length > 3 ? size.toLowerCase() : `size ${size}`);

/** `shop` is where an empty bag sends you: the drop, wherever it is from the page the bag is on. */
export function BagDock({ shop = { href: "#drop", label: "Drop 07 is just below." } }: { shop?: { href: string; label: string } }) {
  const items = useBag();
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const seen = useRef(0);
  const count = items.reduce((sum, l) => sum + l.qty, 0);
  const total = items.reduce((sum, l) => sum + l.qty * l.price, 0);
  const last = items[items.length - 1];

  // The button gives a small kick when something lands in it.
  useEffect(() => {
    if (count > seen.current && !prefersReducedMotion()) {
      button.current?.animate([{ transform: "scale(1)" }, { transform: "scale(1.12)" }, { transform: "scale(1)" }], {
        duration: 420,
        easing: "cubic-bezier(0.23, 1, 0.32, 1)",
      });
    }
    seen.current = count;
  }, [count]);

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      setOpen(false);
      button.current?.focus();
    };
    const onDown = (event: PointerEvent) => {
      if (!root.current?.contains(event.target as Node)) setOpen(false);
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onDown);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onDown);
    };
  }, [open]);

  return (
    <div className="sg-dock" ref={root}>
      <button
        ref={button}
        id="sg-bag"
        type="button"
        className="sg-bag"
        aria-expanded={open}
        aria-controls="sg-bag-panel"
        aria-label={`Bag, ${count} ${count === 1 ? "item" : "items"}`}
        onClick={() => setOpen((was) => !was)}
      >
        <span aria-hidden="true">Bag</span>
        <span className="sg-bag-count" aria-hidden="true">
          <Roll value={String(count)} />
        </span>
      </button>
      <p className="sx-sr" role="status">
        {last ? `${last.name}, ${sizeWords(last.size)}, is in your bag. ${count} ${count === 1 ? "item" : "items"} in total.` : ""}
      </p>

      <div id="sg-bag-panel" className="sg-panel" data-open={open || undefined} inert={!open} role="region" aria-label="Your bag">
        {items.length === 0 ? (
          <p className="sg-panel-empty">
            Nothing in here yet.{" "}
            <Link href={shop.href} onClick={() => setOpen(false)}>
              {shop.label}
            </Link>
          </p>
        ) : (
          <>
            <ul className="sg-panel-list">
              {items.map((line) => (
                <li key={line.key}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={line.img} alt="" width={64} height={64} loading="lazy" decoding="async" />
                  <p>
                    <strong>{line.name}</strong>
                    <span>
                      {sizeWords(line.size).replace(/^s/, "S").replace(/^o/, "O")}, {line.qty} × {ringgit(line.price)}
                    </span>
                  </p>
                  <button type="button" className="sg-panel-drop" onClick={() => bag.remove(line.key)} aria-label={`Remove ${line.name}, ${sizeWords(line.size)}`}>
                    Remove
                  </button>
                </li>
              ))}
            </ul>
            <p className="sg-panel-total">
              <span>Total</span>
              <strong>{ringgit(total)}</strong>
            </p>
            <button type="button" className="sg-btn sg-btn-wide" data-demo="On a real site this goes to checkout: online banking, card or e-wallet.">
              Check out
            </button>
          </>
        )}
      </div>
    </div>
  );
}
