"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { useInView } from "@/components/websites/motion";
import { reelFile, sparing, startFilm, wideShot } from "@/components/websites/reel";
import type { SampleSite } from "@/content/websites";

/** How long a mouse rests on a small picture before the big screen changes to it. */
const REST = 130;

/**
 * The sample websites as a film's scene selection: one large screen that plays the chosen sample's reel, and under it
 * the nine first screens to choose from. A reel that ends hands over to the next sample, so left alone it plays
 * through all nine.
 */
export function SceneSelect({ sites }: { sites: SampleSite[] }) {
  const root = useRef<HTMLDivElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const row = useRef<HTMLOListElement>(null);
  const timer = useRef(0);
  const [on, setOn] = useState(0);
  const [playing, setPlaying] = useState(false);
  const inView = useInView(root, "-20% 0px");
  const site = sites[on];

  // The big screen plays the chosen sample while it is on screen, and rests when it is not.
  useEffect(() => {
    const film = video.current;
    if (!film || sparing()) return;
    if (!inView) {
      film.pause();
      return;
    }
    const file = reelFile(site.slug, window.matchMedia("(max-width: 700px)").matches);
    if (!film.src.endsWith(file)) film.src = file;
    startFilm(film);
  }, [inView, site.slug]);

  const choose = (i: number) => {
    window.clearTimeout(timer.current);
    if (i === on) return;
    setPlaying(false);
    row.current?.style.setProperty("--played", "0");
    setOn(i);
  };

  return (
    <div ref={root} className="cn-select">
      <Link href={`/websites/${site.slug}`} className="cn-big" aria-label={`Open ${site.name}, the sample ${site.kind.toLowerCase()} website`}>
        {sites.map((s, i) => (
          // The stills are stacked, and the chosen one is on top: the film covers it once it is really playing.
          // eslint-disable-next-line @next/next/no-img-element
          <img key={s.slug} src={wideShot(s.slug)} alt="" width={960} height={600} loading="lazy" decoding="async" data-on={i === on || undefined} />
        ))}
        <video
          ref={video}
          muted
          playsInline
          preload="none"
          tabIndex={-1}
          aria-hidden="true"
          disablePictureInPicture
          disableRemotePlayback
          data-on={playing || undefined}
          onPlaying={() => setPlaying(true)}
          onTimeUpdate={(e) => row.current?.style.setProperty("--played", (e.currentTarget.currentTime / (e.currentTarget.duration || 1)).toFixed(3))}
          onEnded={() => choose((on + 1) % sites.length)}
        />
      </Link>

      <div className="cn-now" aria-live="polite">
        <p className="cn-now-kind">{site.kind}</p>
        <p className="cn-now-name">{site.name}</p>
        <p className="cn-now-where">{site.where}</p>
      </div>

      <ol ref={row} className="cn-thumbs" aria-label="Choose a sample website">
        {sites.map((s, i) => (
          <li key={s.slug}>
            <button
              type="button"
              aria-pressed={i === on}
              aria-label={`${s.kind}: ${s.name}`}
              onClick={() => choose(i)}
              onPointerEnter={(e) => {
                if (e.pointerType !== "mouse") return;
                window.clearTimeout(timer.current);
                timer.current = window.setTimeout(() => choose(i), REST);
              }}
              onPointerLeave={() => window.clearTimeout(timer.current)}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={`/websites/shots/${s.slug}-thumb.webp`} alt="" width={800} height={500} loading="lazy" decoding="async" />
              <span>{s.kind}</span>
            </button>
          </li>
        ))}
      </ol>
    </div>
  );
}
