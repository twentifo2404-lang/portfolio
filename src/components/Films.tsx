"use client";

import { Play, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { SocialIcon } from "@/components/SocialIcon";
import { films, type Film } from "@/content/portfolio";

/**
 * A strip of silent looping previews. Clicking one plays the full video with sound.
 * Nothing loads from YouTube before that click.
 */
export function Films() {
  const dialog = useRef<HTMLDialogElement>(null);
  const [film, setFilm] = useState<Film | null>(null);

  return (
    <>
      <ul className="film-strip mt-8" aria-label="AI videos">
        {films.items.map((f) => (
          <li key={f.preview}>
            <button type="button" className="film" onClick={() => { setFilm(f); dialog.current?.showModal(); }}>
              <Preview name={f.preview} />
              <span className="film-play" aria-hidden="true">
                <Play size={22} fill="currentColor" />
              </span>
              <span className="film-label">
                <span className="sr-only">Play: </span>
                <strong className="font-display block text-[19px] font-bold leading-tight">{f.title}</strong>
                <span className="mt-1.5 block text-[15px] text-[#dfe3f5]">
                  {f.account}
                  {f.views && <span className="font-semibold text-[#ffc53d]">, {f.views}</span>}
                </span>
              </span>
            </button>
          </li>
        ))}
      </ul>

      <div className="mt-8 grid gap-x-12 gap-y-6 md:grid-cols-[2fr_1fr]">
        {films.accounts.map((a) => (
          <div key={a.name} className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3 border-t-2 border-white/30 pt-4">
            <p className="leading-snug">
              <strong className="block text-xl">{a.name}</strong>
              <span className="text-[17px] text-[#dfe3f5]">{a.about}</span>
            </p>
            <ul className="-ml-3 flex flex-wrap md:ml-0">
              {a.links.map((l) => (
                <li key={l.label}>
                  <a className="grid size-11 place-items-center hover:text-[#ffc53d]" href={l.href} aria-label={`${a.name} on ${l.label}`}>
                    <SocialIcon name={l.label} className="size-[22px]" />
                  </a>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>

      <dialog
        ref={dialog}
        aria-label={film?.title}
        className="film-dialog"
        // The close event arrives late, so ignore it if something new has been opened since.
        onClose={(e) => { if (!e.currentTarget.open) setFilm(null); }}
        onClick={(e) => { if (e.target === e.currentTarget) e.currentTarget.close(); }}
      >
        {film && (
          <>
            <div className="flex items-center justify-between gap-3 p-3 pl-5">
              <p className="font-display text-lg font-bold leading-tight">{film.title}</p>
              <button type="button" aria-label="Close" className="gallery-btn" onClick={() => dialog.current?.close()}>
                <X size={22} />
              </button>
            </div>
            {"youtube" in film.source ? (
              <iframe
                title={film.title}
                src={`https://www.youtube-nocookie.com/embed/${film.source.youtube}?autoplay=1&rel=0&playsinline=1`}
                allow="autoplay; encrypted-media; fullscreen; picture-in-picture"
                allowFullScreen
              />
            ) : (
              <video src={film.source.file} poster={`/films/${film.preview}.webp`} controls autoPlay playsInline />
            )}
          </>
        )}
      </dialog>
    </>
  );
}

/** Plays only while on screen, and not at all for people who ask for less motion. */
function Preview({ name }: { name: string }) {
  const video = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const el = video.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const watch = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) el.play().catch(() => {});
        else el.pause();
      },
      { threshold: 0.35 },
    );
    watch.observe(el);
    return () => watch.disconnect();
  }, []);

  return <video ref={video} src={`/films/${name}.mp4`} poster={`/films/${name}.webp`} muted loop playsInline preload="none" aria-hidden="true" tabIndex={-1} />;
}
