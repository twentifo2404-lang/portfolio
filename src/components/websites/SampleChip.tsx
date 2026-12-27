"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState, useSyncExternalStore, ViewTransition } from "react";
import { useMedia } from "@/components/websites/motion";
import { AS_A_PHONE } from "@/components/websites/PageMove";
import { phoneShot, sparing, wideShot } from "@/components/websites/reel";

const never = () => () => {};

/**
 * React names the window that takes part in a move between pages, but only for the instant its picture is taken. The
 * sharp copy inside has to stay drawn for the whole move, so the naming is remembered on the window (`data-live`) until
 * the move is over. If nothing is ever named, nothing is drawn, and the small picture grows by itself as it did before.
 */
function remember(el: HTMLDivElement | null) {
  if (!el) return;
  const moving = () => {
    try {
      return document.documentElement.matches(":active-view-transition");
    } catch {
      return false;
    }
  };
  const watcher = new MutationObserver(() => {
    if (!el.style.viewTransitionName || "live" in el.dataset) return;
    el.dataset.live = "";
    const tick = () => {
      if (moving()) requestAnimationFrame(tick);
      else delete el.dataset.live;
    };
    requestAnimationFrame(tick);
  });
  watcher.observe(el, { attributes: true, attributeFilter: ["style"] });
  return () => watcher.disconnect();
}

/**
 * On every sample website: a strip across the top that says the business is made up, and a way back to the list.
 * Render it first inside the page's root element.
 *
 * It also answers every control marked `data-demo="…"`. Those are the buttons a real site would wire to
 * WhatsApp, a booking system or a checkout; here they show the message instead of going anywhere.
 */
export function SampleChip({ name }: { name: string }) {
  const slug = usePathname().split("/")[2];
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

  // The picture that grows into this sample is a small one: a screen on a card, a tile, the little phone. Grown to the
  // window by itself it would be a blur, so this page brings a sharp copy for the move: of the sample as a phone shows it
  // on a phone, of its wide first screen otherwise. Only when the page was arrived at by a link, since then the picture
  // is fetched already, and not where the visitor is saving data or has asked for less motion: there is no move to draw.
  const small = useMedia(AS_A_PHONE);
  const awake = useSyncExternalStore(never, () => true, () => false);
  const [byLink] = useState(awake);
  const sharp = byLink && !sparing();

  const arrow = (
    <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden="true">
      <path d="M8.5 2.5 4 7l4.5 4.5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );

  return (
    <>
      {/*
        What this sample's screen grows into, wherever it was pressed: the whole window. One for each place a screen of it
        stands (the list, the foot of the sample before it, the portfolio's own page), because a name pairs two things only.
        On the list a card has two, its wide screen and the small phone that takes its place on a phone, and only the one
        this width uses is answered here.
      */}
      {[small ? "phone" : "sample", "next", "tile"].map((from) => (
        <ViewTransition key={from} name={`${from}-${slug}`} share="sample-grow" default="none">
          <div className="sx-arrive" aria-hidden="true" ref={sharp ? remember : undefined}>
            {/* eslint-disable-next-line @next/next/no-img-element -- a static export: images are plain files */}
            {sharp && <img src={small ? phoneShot(slug) : wideShot(slug)} alt="" decoding="sync" draggable={false} />}
          </div>
        </ViewTransition>
      ))}
      <aside className="sx-strip" aria-label="About this page">
        <Link href={`/websites#sample-${slug}`} transitionTypes={["sample-close"]}>
          {arrow} All samples
        </Link>
        <p>
          <strong>
            Sample website<span> by Nor Aiman Aliff</span>.
          </strong>{" "}
          <span>{name} is a made-up business.</span>
        </p>
      </aside>
      <Link className="sx-chip" href={`/websites#sample-${slug}`} transitionTypes={["sample-close"]} data-show={away || undefined} tabIndex={away ? undefined : -1} aria-hidden={!away}>
        {arrow} All samples
      </Link>
      <p className="sx-toast" role="status" data-open={open || undefined}>
        {message}
      </p>
    </>
  );
}
