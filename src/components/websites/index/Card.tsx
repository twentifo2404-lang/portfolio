"use client";

import Link from "next/link";
import { use, useEffect, useRef, useState, ViewTransition, type CSSProperties } from "react";
import { prefersReducedMotion, useMedia } from "@/components/websites/motion";
import { AS_A_PHONE } from "@/components/websites/PageMove";
import { Photo } from "@/components/websites/parts";
import { phoneShot, reelFile, sparing, startFilm } from "@/components/websites/reel";
import type { SampleSite } from "@/content/websites";
import { Front } from "./Stack";

/**
 * One sample on the list: what it is, and its screen. Where the sample has a reel the screen plays it while the sample is
 * the one in front, and each thing to try is a button that plays its part. The still under the film is the film's first frame.
 */
export function Card({ site, first }: { site: SampleSite; first: boolean }) {
  const { front, claim } = use(Front);
  const video = useRef<HTMLVideoElement>(null);
  const tries = useRef<HTMLUListElement>(null);
  const reel = site.reel;
  // Someone pressed a thing to try: that plays even where films do not start by themselves.
  const [asked, setAsked] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [part, setPart] = useState(0);
  // On the way into the sample the screen shows its still, the top of the sample's page: that is what it grows into.
  // On a phone the small phone beside it is what grows (see AS_A_PHONE), and the film on the screen carries on.
  const [opening, setOpening] = useState(false);
  const small = useMedia(AS_A_PHONE);
  const open = () => {
    if (!small) setOpening(true);
  };
  const mine = front === site.slug;

  /** The film is fetched the first time it is wanted: a smaller one on a small screen. */
  const fetched = (film: HTMLVideoElement) => {
    if (!film.getAttribute("src")) film.src = reelFile(site.slug, window.matchMedia("(max-width: 700px)").matches);
    return film;
  };

  // It plays while this sample is in front, from the beginning each time, and not behind another tab.
  // Where a visitor has asked for less motion or to save data it waits to be asked.
  useEffect(() => {
    const film = video.current;
    if (!film || !reel) return;
    if (!mine || (sparing() && !asked)) {
      film.pause();
      if (film.readyState >= 1) film.currentTime = 0;
      return;
    }
    const start = () => {
      if (document.hidden) film.pause();
      else startFilm(film);
    };
    fetched(film);
    start();
    document.addEventListener("visibilitychange", start);
    return () => document.removeEventListener("visibilitychange", start);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- `fetched` only reads the sample's name
  }, [mine, asked, reel]);

  // While it plays: which part it is in, and how far through that part, drawn on the part's button.
  useEffect(() => {
    const film = video.current;
    const list = tries.current;
    if (!film || !list || !reel || !playing) return;
    let frame = 0;
    const tick = () => {
      const at = film.currentTime;
      let now = 0;
      reel.marks.forEach((mark, i) => {
        if (at >= mark - 0.03) now = i;
      });
      const from = reel.marks[now];
      const to = reel.marks[now + 1] ?? reel.length;
      setPart(now);
      list.style.setProperty("--p", Math.min(1, Math.max(0, (at - from) / (to - from))).toFixed(3));
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [playing, reel]);

  const play = (i: number) => {
    const film = video.current;
    if (!film || !reel) return;
    setAsked(true);
    setPart(i);
    claim(site.slug);
    fetched(film);
    // On a narrow screen the things to try sit under the sample's screen, which may have gone off the top: bring it back.
    const box = film.getBoundingClientRect();
    if (box.top < 56 || box.bottom > window.innerHeight - 12) {
      window.scrollTo({ top: window.scrollY + box.top - Math.max(64, (window.innerHeight - box.height) * 0.28), behavior: prefersReducedMotion() ? "auto" : "smooth" });
    }
    // A film not yet fetched cannot be wound on: it is, once it knows its own length. Either way it is asked to play
    // here, inside the press: a browser that starts no film by itself (see `startFilm`) starts one for a press.
    const wind = () => {
      film.currentTime = reel.marks[i] + 0.02;
      startFilm(film);
    };
    if (film.readyState >= 1) wind();
    else {
      film.addEventListener("loadedmetadata", wind, { once: true });
      startFilm(film);
    }
  };

  return (
    <article className="wb-card" data-playing={(playing && !opening) || undefined}>
      <div className="wb-card-text">
        <p className="wb-kind">{site.kind}</p>
        <h2 style={{ fontFamily: `var(--wb-${site.slug}), var(--font-display), sans-serif` }}>{site.name}</h2>
        <p className="wb-where">{site.where}</p>
        <p className="wb-line">{site.line}</p>
        <ul className="wb-tries" aria-label="Things to try" ref={tries} style={{ "--p": 0 } as CSSProperties}>
          {site.tries.map((thing, i) => (
            <li key={thing} data-on={(reel && playing && part === i) || undefined}>
              {reel ? (
                <button type="button" aria-pressed={playing && part === i} onClick={() => play(i)}>
                  {thing}
                </button>
              ) : (
                thing
              )}
            </li>
          ))}
        </ul>
        <Link className="wb-btn wb-btn-accent" href={`/websites/${site.slug}`} transitionTypes={["sample-open"]} onClick={open}>
          Open {site.name}
        </Link>
      </div>
      <Link className="wb-shots" href={`/websites/${site.slug}`} transitionTypes={["sample-open"]} onClick={open} tabIndex={-1} aria-hidden="true">
        <span className="wb-browser">
          <span className="wb-browser-bar">
            <i />
            <i />
            <i />
          </span>
          {/* Opening the sample, this screen grows into it; coming back, the sample shrinks into this screen. */}
          <ViewTransition name={`sample-${site.slug}`} share="sample-grow" default="none">
            <span className="wb-screen">
              {reel ? (
                <>
                  {/* Fetched with the page and drawn at once, so that it is there to be shrunk into when a visitor comes back from the sample. */}
                  {/* eslint-disable-next-line @next/next/no-img-element -- a static export: images are plain files */}
                  <img src={`/websites/reels/${site.slug}.webp`} alt="" width={960} height={600} loading="eager" fetchPriority={first ? "high" : "low"} decoding="sync" draggable={false} />
                  <video
                    ref={video}
                    muted
                    loop
                    playsInline
                    preload="none"
                    tabIndex={-1}
                    disablePictureInPicture
                    disableRemotePlayback
                    onPlaying={() => setPlaying(true)}
                    onPause={() => setPlaying(false)}
                  />
                </>
              ) : (
                <Photo src={`/websites/shots/${site.slug}-desktop.webp`} alt="" width={1440} height={900} eager={first} />
              )}
            </span>
          </ViewTransition>
        </span>
        <span className="wb-phone">
          {/*
            On a phone this is what grows into the sample instead: the sample arrives under the name of one or the other
            (see SampleChip). Drawn at once there, so that it is ready to be come back into.
          */}
          <ViewTransition name={`phone-${site.slug}`} share="sample-grow" default="none">
            {/* eslint-disable-next-line @next/next/no-img-element -- a static export: images are plain files */}
            <img src={phoneShot(site.slug)} alt="" width={780} height={1560} loading={first || (small && !sparing()) ? "eager" : "lazy"} fetchPriority={first ? "high" : undefined} decoding="sync" draggable={false} />
          </ViewTransition>
        </span>
      </Link>
    </article>
  );
}
