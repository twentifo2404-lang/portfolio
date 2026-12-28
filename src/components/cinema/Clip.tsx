"use client";

import { useEffect, useRef, type PointerEvent as ReactPointerEvent, type RefObject } from "react";
import { sparing, startFilm } from "@/components/websites/reel";

/**
 * A silent looping film over its still. "seen" plays it while it is on screen; "point" plays it while a mouse or the
 * keyboard is on the nearest ancestor marked data-clip-host, and winds it back after. Not where the visitor has asked
 * for less motion or to save data: there the still is what shows.
 */
export function Clip({ src, poster, play = "seen", className }: { src: string; poster?: string; play?: "seen" | "point"; className?: string }) {
  const ref = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const film = ref.current;
    if (!film || sparing()) return;
    const load = () => {
      if (!film.getAttribute("src")) film.src = src;
    };

    if (play === "seen") {
      const watch = new IntersectionObserver(
        ([entry]) => {
          if (entry.isIntersecting) {
            load();
            startFilm(film);
          } else film.pause();
        },
        { threshold: 0.35 },
      );
      watch.observe(film);
      return () => watch.disconnect();
    }

    const host = film.closest<HTMLElement>("[data-clip-host]");
    if (!host) return;
    const start = (event: Event) => {
      if (event instanceof PointerEvent && event.pointerType !== "mouse") return;
      load();
      startFilm(film);
    };
    const stop = () => {
      film.pause();
      if (film.readyState >= 1) film.currentTime = 0;
    };
    host.addEventListener("pointerenter", start);
    host.addEventListener("pointerleave", stop);
    host.addEventListener("focusin", start);
    host.addEventListener("focusout", stop);
    return () => {
      host.removeEventListener("pointerenter", start);
      host.removeEventListener("pointerleave", stop);
      host.removeEventListener("focusin", start);
      host.removeEventListener("focusout", stop);
    };
  }, [src, play]);

  return (
    <video
      ref={ref}
      poster={poster}
      muted
      loop
      playsInline
      preload="none"
      aria-hidden="true"
      tabIndex={-1}
      disablePictureInPicture
      disableRemotePlayback
      className={className}
      onPlaying={(e) => e.currentTarget.setAttribute("data-on", "")}
      onPause={(e) => e.currentTarget.removeAttribute("data-on")}
    />
  );
}

/**
 * Lets a mouse take a sideways-scrolling row and pull it along, as a finger does. A pull of more than a few pixels is
 * not a click, so a link under the mouse is not followed at the end of it.
 */
export function useDragScroll(ref: RefObject<HTMLElement | null>) {
  const grip = useRef<{ x: number; left: number; moved: boolean } | null>(null);
  return {
    onPointerDown: (event: ReactPointerEvent) => {
      if (event.pointerType !== "mouse" || event.button !== 0 || !ref.current) return;
      grip.current = { x: event.clientX, left: ref.current.scrollLeft, moved: false };
    },
    onPointerMove: (event: ReactPointerEvent) => {
      const held = grip.current;
      const row = ref.current;
      if (!held || !row) return;
      const by = event.clientX - held.x;
      if (!held.moved && Math.abs(by) < 6) return;
      if (!held.moved) {
        held.moved = true;
        row.setPointerCapture(event.pointerId);
        row.setAttribute("data-pulled", "");
      }
      row.scrollLeft = held.left - by;
    },
    onPointerUp: (event: ReactPointerEvent) => {
      const row = ref.current;
      if (grip.current?.moved && row) {
        row.releasePointerCapture(event.pointerId);
        // The click that follows a pull is swallowed once, then the row is itself again.
        const swallow = (click: Event) => {
          click.preventDefault();
          click.stopPropagation();
        };
        row.addEventListener("click", swallow, { capture: true, once: true });
        window.setTimeout(() => {
          row.removeEventListener("click", swallow, { capture: true });
          row.removeAttribute("data-pulled");
        }, 0);
      }
      grip.current = null;
    },
    onPointerCancel: () => {
      grip.current = null;
      ref.current?.removeAttribute("data-pulled");
    },
  };
}
