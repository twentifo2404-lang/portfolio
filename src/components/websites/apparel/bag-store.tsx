"use client";

import { useSyncExternalStore } from "react";
import { prefersReducedMotion } from "@/components/websites/motion";

/**
 * The shopping bag for the Senget sample: a tiny store that any component can add to,
 * and the throw that carries a product photo up to the bag button.
 */

export type BagLine = { key: string; name: string; size: string; price: number; img: string; qty: number };

let lines: BagLine[] = [];
const nothing: BagLine[] = [];
const listeners = new Set<() => void>();

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}
function emit() {
  for (const listener of listeners) listener();
}

export const bag = {
  add(item: { id: string; name: string; size: string; price: number; img: string }) {
    const key = `${item.id}-${item.size}`;
    lines = lines.some((l) => l.key === key)
      ? lines.map((l) => (l.key === key ? { ...l, qty: l.qty + 1 } : l))
      : [...lines, { key, name: item.name, size: item.size, price: item.price, img: item.img, qty: 1 }];
    emit();
  },
  remove(key: string) {
    lines = lines.filter((l) => l.key !== key);
    emit();
  },
};

export function useBag() {
  return useSyncExternalStore(
    subscribe,
    () => lines,
    () => nothing,
  );
}

/**
 * Throws a copy of a product photo from where it sits to the bag button, then calls `land`.
 * Sideways it speeds up, upwards it slows down, so the path is an arc rather than a straight line.
 */
export function flyToBag(from: HTMLElement, src: string, land: () => void) {
  const target = document.getElementById("sg-bag");
  const host = document.querySelector(".senget");
  if (!target || !host || prefersReducedMotion()) {
    land();
    return;
  }
  const a = from.getBoundingClientRect();
  const b = target.getBoundingClientRect();
  const ghost = document.createElement("div");
  ghost.className = "sg-ghost";
  ghost.style.cssText = `left:${a.left}px;top:${a.top}px;width:${a.width}px;height:${a.height}px`;
  const img = document.createElement("img");
  img.src = src;
  img.alt = "";
  ghost.appendChild(img);
  host.appendChild(ghost);

  const dx = b.left + b.width / 2 - (a.left + a.width / 2);
  const dy = b.top + b.height / 2 - (a.top + a.height / 2);
  const duration = Math.min(900, 520 + Math.hypot(dx, dy) * 0.26);
  ghost.animate([{ transform: "translateX(0)" }, { transform: `translateX(${dx}px)` }], {
    duration,
    easing: "cubic-bezier(0.55, 0, 0.9, 0.55)",
    fill: "forwards",
  });
  const flight = img.animate(
    [
      { transform: "translateY(0) scale(1)", opacity: 1 },
      { transform: `translateY(${dy}px) scale(0.08)`, opacity: 0.9 },
    ],
    { duration, easing: "cubic-bezier(0.12, 0.7, 0.3, 1)", fill: "forwards" },
  );
  const finish = () => {
    ghost.remove();
    land();
  };
  flight.onfinish = finish;
  flight.oncancel = finish;
}
