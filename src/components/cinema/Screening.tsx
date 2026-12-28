"use client";

import { ChevronLeft, ChevronRight, Play, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { Clip, useDragScroll } from "@/components/cinema/Clip";
import { FADE } from "@/components/cinema/Feature";
import { flyFrom } from "@/components/cinema/fly";
import { sparing, startFilm } from "@/components/websites/reel";

export type FilmItem = {
  title: string;
  account: string;
  views?: string;
  /** The silent preview and its first frame. */
  clip: string;
  poster: string;
  /** The full film: a YouTube id, or a file of its own. */
  youtube?: string;
  file?: string;
};

/**
 * The AI films: one strip that runs off the side of the screen, and a screening room. Pressing a film lifts it off the
 * strip and plays it in full, with sound, on one tall screen in the dark; the films either side are one press away.
 * Nothing loads from YouTube before that press.
 */
export function Screening({ films }: { films: FilmItem[] }) {
  const row = useRef<HTMLUListElement>(null);
  const drag = useDragScroll(row);
  const dialog = useRef<HTMLDialogElement>(null);
  const screen = useRef<HTMLDivElement>(null);
  const leaving = useRef(0);
  const [at, setAt] = useState<number | null>(null);
  /** Closed, and fading away: the film itself has already gone, so that its sound stops at once. */
  const [shut, setShut] = useState(false);
  /** The film whose player has arrived. Until then its first frame covers the player, so the screen is never blank. */
  const [arrived, setArrived] = useState<string | null>(null);
  const film = at === null ? null : films[at];
  const showing = at !== null && !shut;

  // While a film plays in full, the previews on the strip behind it rest. They pick up again when it closes.
  useEffect(() => {
    const previews = Array.from(row.current?.querySelectorAll<HTMLVideoElement>("video") ?? []);
    if (!showing || !previews.length) return;
    for (const preview of previews) preview.pause();
    return () => {
      if (sparing()) return;
      for (const preview of previews) {
        const box = preview.getBoundingClientRect();
        if (preview.getAttribute("src") && box.right > 0 && box.left < window.innerWidth && box.bottom > 0 && box.top < window.innerHeight) startFilm(preview);
      }
    };
  }, [showing]);

  const open = (i: number, from: DOMRect | null) => {
    window.clearTimeout(leaving.current);
    flushSync(() => {
      setAt(i);
      setShut(false);
    });
    dialog.current?.showModal();
    flyFrom(screen.current, from);
  };
  const step = (by: number) => setAt((n) => (n === null ? n : (n + by + films.length) % films.length));

  return (
    <>
      <ul ref={row} className="cn-strip" aria-label="AI films" {...drag}>
        {films.map((f, i) => (
          <li key={f.clip}>
            <button type="button" draggable={false} onClick={(e) => open(i, e.currentTarget.querySelector(".cn-frame")?.getBoundingClientRect() ?? null)}>
              <span className="cn-frame">
                <Clip src={f.clip} poster={f.poster} />
                <span className="cn-play" aria-hidden="true">
                  <Play size={15} fill="currentColor" />
                </span>
              </span>
              <strong>
                <span className="cn-sr">Play: </span>
                {f.title}
              </strong>
              <span>{f.views ?? f.account}</span>
            </button>
          </li>
        ))}
      </ul>

      <dialog
        ref={dialog}
        className="cn-dialog cn-show"
        aria-label={film ? `Playing: ${film.title}` : undefined}
        // The close event arrives late, so it is ignored if something new has been opened since.
        onClose={(e) => {
          if (e.currentTarget.open) return;
          setShut(true);
          leaving.current = window.setTimeout(() => setAt(null), FADE);
        }}
        onClick={(e) => {
          const on = e.target as HTMLElement;
          if (on === e.currentTarget || on.classList.contains("cn-show-in")) e.currentTarget.close();
        }}
        onKeyDown={(e) => {
          // A film with its own controls uses the arrows to move through itself.
          if ((e.target as HTMLElement).tagName === "VIDEO") return;
          if (e.key === "ArrowLeft") step(-1);
          if (e.key === "ArrowRight") step(1);
        }}
      >
        {film && (
          <div className="cn-show-in">
            <button type="button" className="cn-x" aria-label="Close" onClick={() => dialog.current?.close()}>
              <X size={22} />
            </button>
            <button type="button" className="cn-round" data-way="back" aria-label="The film before" onClick={() => step(-1)}>
              <ChevronLeft size={22} />
            </button>
            <div ref={screen} className="cn-show-screen">
              {shut ? null : film.youtube ? (
                <iframe
                  key={film.youtube}
                  title={film.title}
                  src={`https://www.youtube-nocookie.com/embed/${film.youtube}?autoplay=1&rel=0&playsinline=1`}
                  allow="autoplay; encrypted-media; fullscreen; picture-in-picture"
                  allowFullScreen
                  onLoad={() => {
                    const id = film.youtube ?? null;
                    window.setTimeout(() => setArrived(id), 450);
                  }}
                />
              ) : (
                <video key={film.file} src={film.file} poster={film.poster} controls autoPlay playsInline />
              )}
              {film.youtube && (
                // eslint-disable-next-line @next/next/no-img-element
                <img key={film.poster} className="cn-show-still" src={film.poster} alt="" data-gone={(!shut && arrived === film.youtube) || undefined} />
              )}
            </div>
            <button type="button" className="cn-round" data-way="on" aria-label="The film after" onClick={() => step(1)}>
              <ChevronRight size={22} />
            </button>
            <p className="cn-show-name" aria-live="polite">
              <strong>{film.title}</strong>
              <span>
                {film.account}
                {film.views && `, ${film.views}`}
              </span>
            </p>
          </div>
        )}
      </dialog>
    </>
  );
}
