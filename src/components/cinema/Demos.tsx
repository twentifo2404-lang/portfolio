"use client";

import { useState } from "react";

export type DemoItem = {
  slug: string;
  name: string;
  tagline: string;
  url: string;
  /** The address as people say it: zahab.tech. */
  host: string;
  /** False for a site that refuses to load inside another page: it shows its first screen and opens in its own page. */
  runsHere: boolean;
  cover?: { src: string; alt: string };
  /** Said in place of the line about why it opens in its own page. A sample uses it to say what is made up. */
  note?: string;
  /** The words on the button that opens it, where its address is too long to be one. */
  cta?: string;
};

/**
 * The real apps, to try without leaving the page: one large screen for the chosen app, and under it the apps to choose
 * from. An app that allows it runs right on the screen; any other shows its first screen and opens in its own page.
 * Nothing loads from an app until the visitor asks for it.
 */
export function Demos({ demos }: { demos: DemoItem[] }) {
  const [on, setOn] = useState(0);
  const [running, setRunning] = useState(false);
  const demo = demos[on];
  if (!demo) return null;
  const live = running && demo.runsHere;

  return (
    <div className="cn-live" data-running={live || undefined}>
      <div className="cn-live-screen">
        {demos.map(
          (d, i) =>
            d.cover && (
              // The words over it say what it is, so the picture has none of its own.
              // eslint-disable-next-line @next/next/no-img-element
              <img key={d.slug} src={d.cover.src} alt="" width={1280} height={800} loading="lazy" decoding="async" draggable={false} data-on={i === on || undefined} />
            ),
        )}
        {live ? (
          <iframe key={demo.slug} src={demo.url} title={`${demo.name}, running live`} sandbox="allow-scripts allow-same-origin allow-forms allow-popups" />
        ) : (
          // Until it runs, the screen shows the app's own first screen, in shade, behind its name and the button.
          <div className="cn-live-card" aria-live="polite">
            <p className="cn-live-name">{demo.name}</p>
            <p className="cn-live-line">{demo.tagline}</p>
            {demo.runsHere ? (
              <button type="button" className="cn-btn cn-btn-solid" onClick={() => setRunning(true)}>
                Run it here
              </button>
            ) : (
              <>
                <p className="cn-live-note">{demo.note ?? "For its users' safety, this one doesn't run inside other sites. It opens in its own page."}</p>
                <a className="cn-btn cn-btn-solid" href={demo.url} target="_blank" rel="noreferrer">
                  {demo.cta ?? `Open ${demo.host}`}
                </a>
              </>
            )}
          </div>
        )}
      </div>

      {/* Under the screen: where the app lives, and the ways out of it. */}
      <p className="cn-live-bar">
        <span>{live ? `Running from ${demo.host}` : demo.host}</span>
        <span>
          {live && (
            <button type="button" className="cn-text-link" onClick={() => setRunning(false)}>
              Stop it
            </button>
          )}
          <a className="cn-text-link" href={demo.url} target="_blank" rel="noreferrer">
            Open in a new page
          </a>
        </span>
      </p>

      <ol className="cn-thumbs" aria-label="Choose an app">
        {demos.map((d, i) => (
          <li key={d.slug}>
            <button
              type="button"
              aria-pressed={i === on}
              aria-label={d.name}
              onClick={() => {
                setOn(i);
                setRunning(false);
              }}
            >
              {d.cover && (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={d.cover.src} alt="" width={1280} height={800} loading="lazy" decoding="async" draggable={false} />
              )}
              <span>{d.name}</span>
            </button>
          </li>
        ))}
      </ol>
    </div>
  );
}
