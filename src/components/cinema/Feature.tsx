"use client";

import { X } from "lucide-react";
import { useImperativeHandle, useRef, useState, type CSSProperties, type ReactNode, type Ref } from "react";
import { flushSync } from "react-dom";
import { flyFrom } from "@/components/cinema/fly";
import { prefersReducedMotion } from "@/components/websites/motion";

/** What a project's closer look holds. All of it comes from src/content. */
export type FeatureWork = {
  slug: string;
  name: string;
  line: string;
  role: string;
  year: string;
  glow: string;
  /** The numbers said under its screen on the ring: three at most. */
  facts: { value: string; label: string }[];
  /** The numbers its closer look has room for. */
  figures: { value: string; label: string }[];
  stack: string[];
  url?: string;
  /** The address as people say it: zahab.tech. */
  domain?: string;
  /** The real app can run inside this page. */
  runsHere: boolean;
  note?: string;
  link?: { label: string; href: string };
  /** Its screenshots, the one on the ring first. None for a project with no screen of its own. */
  stills: { src: string; alt: string; caption?: string }[];
};

export type FeatureHandle = {
  /** Opens the closer look at project `index`, its screen growing out of the rectangle `from`. */
  open: (index: number, from: DOMRect | null) => void;
};

/** How long a mouse rests on a small picture before the big screen changes to it. */
const REST = 110;
/** How long a closer look takes to fade away once closed. Its words stay until then. Keep in step with .cn-dialog in cinema.css. */
export const FADE = 200;

/**
 * A closer look at one project: its screen comes off the ring and fills the room, with what the project is beside it.
 * Where the project has more screenshots they can be gone through, and where the real app allows it, it runs right
 * there on the screen. Nothing loads from a project's own site until the visitor asks for it.
 */
export function Feature({ ref, works, boards, onShut }: { ref: Ref<FeatureHandle>; works: FeatureWork[]; boards: ReactNode[]; onShut: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const screen = useRef<HTMLDivElement>(null);
  const timer = useRef(0);
  const leaving = useRef(0);
  const [at, setAt] = useState<number | null>(null);
  const [still, setStill] = useState(0);
  const [running, setRunning] = useState(false);
  const work = at === null ? null : works[at];

  useImperativeHandle(
    ref,
    () => ({
      open(index, from) {
        window.clearTimeout(leaving.current);
        // The screen has to be on the page before it can be measured and sent on its way.
        flushSync(() => {
          setAt(index);
          setStill(0);
          setRunning(false);
        });
        dialog.current?.showModal();
        flyFrom(screen.current, from);
      },
    }),
    [],
  );

  /** Starts or stops the real app. Where the browser can, the screen grows into its new size instead of jumping. */
  const run = (on: boolean) => {
    const morph = (document as Document & { startViewTransition?: (change: () => void) => unknown }).startViewTransition;
    if (morph && !prefersReducedMotion()) morph.call(document, () => flushSync(() => setRunning(on)));
    else setRunning(on);
  };

  const show = (i: number) => {
    window.clearTimeout(timer.current);
    setStill(i);
  };

  return (
    <dialog
      ref={dialog}
      className="cn-dialog cn-feat"
      aria-labelledby="cn-feat-name"
      data-running={running || undefined}
      onClose={() => {
        // The real app stops at once; the rest stays while the room fades back, and is cleared after.
        setRunning(false);
        onShut();
        leaving.current = window.setTimeout(() => setAt(null), FADE);
      }}
      onClick={(e) => {
        // A press on the dark around the screen and the words closes it.
        const on = e.target as HTMLElement;
        if (on === e.currentTarget || on.classList.contains("cn-feat-in")) e.currentTarget.close();
      }}
      onKeyDown={(e) => {
        if (!work || running || work.stills.length < 2 || (e.key !== "ArrowLeft" && e.key !== "ArrowRight")) return;
        show((still + (e.key === "ArrowRight" ? 1 : -1) + work.stills.length) % work.stills.length);
      }}
    >
      {work && at !== null && (
        <div className="cn-feat-in" style={{ "--glow": work.glow } as CSSProperties}>
          <button type="button" className="cn-x" aria-label="Close" onClick={() => dialog.current?.close()}>
            <X size={22} />
          </button>

          <div className="cn-feat-view">
            <div ref={screen} className="cn-feat-screen">
              {running && work.url ? (
                <iframe src={work.url} title={`${work.name}, running live`} sandbox="allow-scripts allow-same-origin allow-forms allow-popups" />
              ) : work.stills.length > 0 ? (
                work.stills.map((shot, i) => (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img key={shot.src} src={shot.src} alt={i === still ? shot.alt : ""} loading={i === 0 ? "eager" : "lazy"} decoding="async" draggable={false} data-on={i === still || undefined} />
                ))
              ) : (
                boards[at]
              )}
            </div>

            {running ? (
              <p className="cn-feat-live">
                <span>
                  This is the real {work.name}, running from <b>{work.domain}</b>.
                </span>
                <span>
                  <a className="cn-text-link" href={work.url} target="_blank" rel="noreferrer">
                    Open it in its own page
                  </a>
                  <button type="button" className="cn-text-link" onClick={() => run(false)}>
                    Stop it
                  </button>
                </span>
              </p>
            ) : (
              work.stills.length > 1 && (
                <>
                  <p className="cn-feat-cap" aria-live="polite">
                    {work.stills[still].caption}
                  </p>
                  <ol className="cn-feat-thumbs" aria-label={`${work.name}: screenshots`}>
                    {work.stills.map((shot, i) => (
                      <li key={shot.src}>
                        <button
                          type="button"
                          aria-pressed={i === still}
                          aria-label={shot.caption ?? shot.alt}
                          onClick={() => show(i)}
                          onPointerEnter={(e) => {
                            if (e.pointerType !== "mouse") return;
                            window.clearTimeout(timer.current);
                            timer.current = window.setTimeout(() => setStill(i), REST);
                          }}
                          onPointerLeave={() => window.clearTimeout(timer.current)}
                        >
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img src={shot.src} alt="" loading="lazy" decoding="async" draggable={false} />
                        </button>
                      </li>
                    ))}
                  </ol>
                </>
              )
            )}
          </div>

          <div className="cn-feat-body">
            <h2 id="cn-feat-name">{work.name}</h2>
            <p className="cn-feat-line">{work.line}</p>
            {work.figures.length > 0 && (
              <dl className="cn-facts">
                {work.figures.map((fact) => (
                  <div key={fact.label}>
                    <dt>{fact.value}</dt>
                    <dd>{fact.label}</dd>
                  </div>
                ))}
              </dl>
            )}
            {/* Set as a film's credits: the part on the left, who or what on the right. */}
            <dl className="cn-feat-credits">
              <div>
                <dt>My part</dt>
                <dd>{work.role}</dd>
              </div>
              <div>
                <dt>Year</dt>
                <dd>{work.year}</dd>
              </div>
              <div>
                <dt>Built with</dt>
                <dd>{work.stack.join(", ")}</dd>
              </div>
            </dl>
            {work.note && <p className="cn-feat-note">{work.note}</p>}
            {(work.url || work.link) && (
              <div className="cn-feat-acts">
                {work.runsHere && !running && (
                  <button type="button" className="cn-btn cn-btn-solid" onClick={() => run(true)}>
                    Run it here
                  </button>
                )}
                {work.url && (
                  <a className={`cn-btn${work.runsHere ? "" : " cn-btn-solid"}`} href={work.url} target="_blank" rel="noreferrer">
                    Visit {work.domain}
                  </a>
                )}
                {work.link && (
                  <a className="cn-text-link" href={work.link.href} target="_blank" rel="noreferrer">
                    {work.link.label}
                  </a>
                )}
              </div>
            )}
          </div>
        </div>
      )}
    </dialog>
  );
}
