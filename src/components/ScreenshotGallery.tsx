"use client";

import { ChevronLeft, ChevronRight, X } from "lucide-react";
import { useRef, useState } from "react";

type Shot = { src: string; alt: string; caption?: string };

/** A strip of screenshots to swipe or step through. Clicking one opens the same strip at full size. */
export function ScreenshotGallery({ name, shots }: { name: string; shots: Shot[] }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [openAt, setOpenAt] = useState<number | null>(null);

  return (
    <div>
      <Strip name={name} shots={shots} onOpen={(i) => { setOpenAt(i); dialog.current?.showModal(); }} />
      <dialog
        ref={dialog}
        aria-label={`${name} screenshots`}
        className="gallery-dialog"
        // The close event arrives late, so ignore it if something new has been opened since.
        onClose={(e) => { if (!e.currentTarget.open) setOpenAt(null); }}
        onClick={(e) => { if (e.target === e.currentTarget) e.currentTarget.close(); }}
      >
        {openAt !== null && (
          <div className="p-3 sm:p-5">
            <div className="mb-3 flex items-center justify-between gap-4">
              <p className="font-display text-2xl font-bold">{name}</p>
              <button type="button" aria-label="Close" className="gallery-btn" onClick={() => dialog.current?.close()}>
                <X size={22} />
              </button>
            </div>
            <Strip name={name} shots={shots} start={openAt} />
          </div>
        )}
      </dialog>
    </div>
  );
}

function Strip({ name, shots, start = 0, onOpen }: { name: string; shots: Shot[]; start?: number; onOpen?: (i: number) => void }) {
  const track = useRef<HTMLUListElement | null>(null);
  const [at, setAt] = useState(start);

  function go(i: number) {
    const el = track.current;
    if (!el) return;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    el.scrollTo({ left: i * el.clientWidth, behavior: still ? "auto" : "smooth" });
  }

  return (
    <div>
      <ul
        ref={(el) => {
          // Open on the screenshot that was clicked.
          if (el && !track.current && start) el.scrollLeft = start * el.clientWidth;
          track.current = el;
        }}
        tabIndex={0}
        aria-label={`${name} screenshots, scroll sideways for more`}
        className="gallery-track"
        onScroll={(e) => setAt(Math.round(e.currentTarget.scrollLeft / e.currentTarget.clientWidth))}
      >
        {shots.map((s, i) => {
          // eslint-disable-next-line @next/next/no-img-element
          const img = <img src={s.src} alt={s.alt} width={1460} height={746} loading="lazy" className={onOpen ? "block aspect-[16/10] w-full object-cover object-left-top" : "block h-auto max-h-[calc(100dvh-190px)] w-full object-contain"} />;
          return (
            <li key={s.src}>
              {onOpen ? (
                <button type="button" className="block w-full cursor-zoom-in" onClick={() => onOpen(i)} tabIndex={i === at ? 0 : -1}>
                  {img}
                </button>
              ) : (
                img
              )}
            </li>
          );
        })}
      </ul>
      <div className="mt-3 flex items-center gap-2">
        <p aria-live="polite" className="min-w-0 flex-1 text-[15px] font-semibold leading-snug">
          {shots[at]?.caption}{" "}
          <span className="font-normal text-[#a9b1cf]">
            {at + 1} of {shots.length}
          </span>
        </p>
        <button type="button" aria-label="Previous screenshot" className="gallery-btn" disabled={at === 0} onClick={() => go(at - 1)}>
          <ChevronLeft size={22} />
        </button>
        <button type="button" aria-label="Next screenshot" className="gallery-btn" disabled={at === shots.length - 1} onClick={() => go(at + 1)}>
          <ChevronRight size={22} />
        </button>
      </div>
    </div>
  );
}
