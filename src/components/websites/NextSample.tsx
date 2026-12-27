"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState, ViewTransition, type CSSProperties } from "react";
import { AS_A_PHONE } from "@/components/websites/PageMove";
import { fetchShot, reelFile, sparing, startFilm } from "@/components/websites/reel";
import { sampleSites } from "@/content/websites";

/**
 * Under every sample website, after its own foot: the next sample on the list, in that sample's colours, with its reel
 * playing on a screen. The nine go round, so the last is followed by the first. On the list itself there is nothing to follow.
 */
export function NextSample() {
  const slug = usePathname().split("/")[2];
  const at = sampleSites.findIndex((site) => site.slug === slug);
  const next = at < 0 ? null : sampleSites[(at + 1) % sampleSites.length];
  const panel = useRef<HTMLElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const reel = next?.reel;
  const following = next?.slug;
  // On the way into the next sample the screen shows its still, the top of that sample's page: that is what it grows into.
  const [opening, setOpening] = useState(false);

  // The reel plays while the screen is in view, from its beginning each time. While any of this is in view, the floating
  // way back to the list steps aside: the same link is here.
  useEffect(() => {
    const el = panel.current;
    const film = video.current;
    if (!el) return;
    const quiet = sparing();
    const io = new IntersectionObserver(
      ([entry]) => {
        document.documentElement.toggleAttribute("data-sx-next", entry.isIntersecting);
        if (following && entry.isIntersecting) fetchShot(following, AS_A_PHONE);
        if (!film || quiet || !following) return;
        if (entry.intersectionRatio >= 0.5) {
          if (!film.getAttribute("src")) film.src = reelFile(following, true);
          startFilm(film);
        } else {
          film.pause();
          if (film.readyState >= 1 && entry.intersectionRatio === 0) film.currentTime = 0;
        }
      },
      { threshold: [0, 0.5] },
    );
    io.observe(el);
    return () => {
      io.disconnect();
      document.documentElement.removeAttribute("data-sx-next");
    };
  }, [following]);

  if (!next) return null;
  const href = `/websites/${next.slug}`;

  return (
    <aside
      className="sx-next"
      ref={panel}
      aria-labelledby="sx-next-name"
      style={{ "--panel": next.panel, "--ink": next.ink, "--accent": next.accent, "--accent-ink": next.accentInk } as CSSProperties}
    >
      <div className="sx-next-text">
        <p className="sx-next-label">Next sample</p>
        <h2 id="sx-next-name">{next.name}</h2>
        <p className="sx-next-where">{next.where}</p>
        <p className="sx-next-do">
          <Link className="sx-next-open" href={href} transitionTypes={["sample-open"]} onClick={() => setOpening(true)}>
            Open {next.name}
          </Link>
          <Link className="sx-next-all" href={`/websites#sample-${slug}`} transitionTypes={["sample-close"]}>
            All nine samples
          </Link>
        </p>
      </div>
      <Link className="sx-next-shot" href={href} transitionTypes={["sample-open"]} onClick={() => setOpening(true)} tabIndex={-1} aria-hidden="true">
        <span className="sx-next-bar">
          <i />
          <i />
          <i />
        </span>
        {/* Opening the next sample, this screen grows into it. */}
        <ViewTransition name={`next-${next.slug}`} share="sample-grow" default="none">
          <span className="sx-next-screen">
            {/* eslint-disable-next-line @next/next/no-img-element -- a static export: images are plain files */}
            <img src={reel ? `/websites/reels/${next.slug}.webp` : `/websites/shots/${next.slug}-desktop.webp`} alt="" width={960} height={600} loading="lazy" decoding="async" draggable={false} />
            {reel && <video ref={video} hidden={opening} muted loop playsInline preload="none" tabIndex={-1} disablePictureInPicture disableRemotePlayback />}
          </span>
        </ViewTransition>
      </Link>
    </aside>
  );
}
