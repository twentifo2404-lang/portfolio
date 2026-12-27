"use client";

import Link from "next/link";
import { useRef, useState, ViewTransition, type PointerEvent } from "react";
import { AS_A_PHONE } from "@/components/websites/PageMove";
import { fetchShot, reelFile, sparing, startFilm } from "@/components/websites/reel";
import { sampleSites, type SampleSite } from "@/content/websites";

/** How long a mouse rests on a tile before its reel is fetched: crossing the wall does not fetch nine films. */
const REST = 140;

/**
 * The sample websites on the portfolio's own page: a wall of nine first screens. Under a mouse, or with the keyboard on
 * it, a tile plays its sample's reel in place of the still. Pressed, the tile's screen grows into the sample.
 */
export function SiteWall() {
  return (
    <ul className="site-wall mt-7">
      {sampleSites.map((site) => (
        <li key={site.slug}>
          <Tile site={site} />
        </li>
      ))}
    </ul>
  );
}

function Tile({ site }: { site: SampleSite }) {
  const video = useRef<HTMLVideoElement>(null);
  const timer = useRef(0);
  const [playing, setPlaying] = useState(false);
  // On the way into the sample the screen shows its still: that is what grows.
  const [opening, setOpening] = useState(false);

  const start = () => {
    const film = video.current;
    // The picture this tile grows into is fetched as soon as the tile looks wanted, so that the move finds it ready.
    fetchShot(site.slug, AS_A_PHONE);
    // The film is of the sample on a wide screen; a phone's tiles are tall and show the phone's own screen, so they stay still.
    if (!film || sparing() || !window.matchMedia("(min-width: 520px)").matches) return;
    if (!film.getAttribute("src")) film.src = reelFile(site.slug, true);
    startFilm(film);
  };
  const stop = () => {
    window.clearTimeout(timer.current);
    const film = video.current;
    if (!film) return;
    film.pause();
    if (film.readyState >= 1) film.currentTime = 0;
  };
  const onPointerEnter = (event: PointerEvent) => {
    if (event.pointerType !== "mouse") return;
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(start, REST);
  };

  return (
    <Link
      href={`/websites/${site.slug}`}
      className="site-tile"
      transitionTypes={["sample-open"]}
      data-playing={(playing && !opening) || undefined}
      onPointerEnter={onPointerEnter}
      onPointerLeave={stop}
      onFocus={start}
      onBlur={stop}
      onPointerDown={() => fetchShot(site.slug, AS_A_PHONE)}
      onClick={() => setOpening(true)}
    >
      {/* The sample's own colour shows until its picture has loaded. */}
      <ViewTransition name={`tile-${site.slug}`} share="sample-grow" default="none">
        <span className="site-shot" style={{ background: site.panel }}>
          <picture>
            <source media="(max-width: 519px)" srcSet={`/websites/shots/${site.slug}-thumb-tall.webp`} width={360} height={560} />
            <img src={`/websites/shots/${site.slug}-thumb.webp`} alt="" width={800} height={500} loading="lazy" decoding="async" draggable={false} />
          </picture>
          {site.reel && <video ref={video} muted loop playsInline preload="none" tabIndex={-1} disablePictureInPicture disableRemotePlayback onPlaying={() => setPlaying(true)} onPause={() => setPlaying(false)} />}
        </span>
      </ViewTransition>
      <span className="site-kind">{site.kind}</span>
      <span className="site-name font-display">{site.name}</span>
    </Link>
  );
}
