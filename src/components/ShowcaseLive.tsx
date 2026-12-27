"use client";

import { useState, type PointerEvent, type ReactNode } from "react";

/** A glow that follows the mouse across whatever it wraps. Without a mouse it rests top right. */
export function Spotlight({ children, className }: { children: ReactNode; className?: string }) {
  function follow(e: PointerEvent<HTMLDivElement>) {
    // A finger only passes over on its way to scrolling, which would make the glow jump to wherever it landed.
    if (e.pointerType !== "mouse") return;
    const box = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty("--mx", `${e.clientX - box.left}px`);
    e.currentTarget.style.setProperty("--my", `${e.clientY - box.top}px`);
    // The same place as a number from -1 to 1 each way, for anything that leans toward the pointer.
    e.currentTarget.style.setProperty("--px", ((e.clientX - box.left) / box.width * 2 - 1).toFixed(3));
    e.currentTarget.style.setProperty("--py", ((e.clientY - box.top) / box.height * 2 - 1).toFixed(3));
  }
  return (
    <div className={`spot ${className ?? ""}`} onPointerMove={follow}>
      {children}
    </div>
  );
}

export type Demo = {
  slug: string;
  name: string;
  tagline: string;
  url: string;
  /** False for a site that refuses to load inside another page: it shows its screenshot and opens in its own page. */
  runsHere: boolean;
  cover?: { src: string; alt: string };
  /** Said in place of the line about why it opens in its own page. A sample uses it to say what is made up. */
  note?: string;
  /** The words on the button that opens it, where its address is too long to be one. */
  cta?: string;
};

/** A browser window on the page that runs the real apps. Nothing loads until the visitor asks for it. */
export function LiveDemos({ demos }: { demos: Demo[] }) {
  const [active, setActive] = useState(0);
  const [running, setRunning] = useState(false);
  const demo = demos[active];
  if (!demo) return null;

  return (
    <div className="demo">
      <div className="flex flex-wrap gap-2.5" role="group" aria-label="Choose an app">
        {demos.map((d, i) => (
          <button
            key={d.slug}
            type="button"
            aria-pressed={i === active}
            onClick={() => setActive(i)}
            className={`press min-h-12 rounded-full px-5 text-[17px] font-semibold ${
              i === active ? "bg-[#ffc53d] text-[#080b16]" : "bg-white/10 text-white hover:bg-white/20"
            }`}
          >
            {d.name}
          </button>
        ))}
      </div>

      <div className="mt-4 overflow-hidden rounded-[20px] border border-white/15 bg-[#111629]">
        <div className="flex items-center gap-3 border-b border-white/15 px-4 py-3">
          <span aria-hidden="true" className="flex gap-1.5 max-[480px]:hidden">
            <i className="size-3 rounded-full bg-[#ff5f57]" />
            <i className="size-3 rounded-full bg-[#febc2e]" />
            <i className="size-3 rounded-full bg-[#28c840]" />
          </span>
          <span className="min-w-0 flex-1 truncate rounded-full bg-white/10 px-4 py-1.5 text-[15px] text-[#c9cfe6]">
            {new URL(demo.url).hostname}
          </span>
          <a className="-my-1 shrink-0 py-3 text-[15px] font-semibold text-[#ffc53d] underline-offset-4 hover:underline" href={demo.url}>
            Open in a new page
          </a>
        </div>

        {demo.runsHere && running ? (
          <iframe
            key={demo.slug}
            src={demo.url}
            title={`${demo.name}, running live`}
            className="block h-[min(72svh,640px)] w-full border-0 bg-white"
            loading="lazy"
            sandbox="allow-scripts allow-same-origin allow-forms allow-popups"
          />
        ) : (
          // Until it runs, the window shows the app's own first screen, in shade, behind its name and the button.
          <div className="demo-stage relative grid min-h-[340px] place-items-center overflow-hidden px-6 py-12 text-center sm:h-[min(72svh,640px)]">
            {demo.cover && (
              // The name beside it says what it is, so the picture has no words of its own.
              // eslint-disable-next-line @next/next/no-img-element
              <img key={demo.slug} src={demo.cover.src} alt="" loading="lazy" className="demo-poster" />
            )}
            <div className="relative">
              <p className="font-display text-[clamp(30px,4.4vw,56px)] font-extrabold leading-none">{demo.name}</p>
              <p className="mx-auto mt-3 max-w-[440px] text-lg text-white">{demo.tagline}</p>
              {demo.runsHere ? (
                <button
                  type="button"
                  onClick={() => setRunning(true)}
                  className="press mt-6 min-h-12 rounded-full bg-[#3d5bff] px-7 py-3.5 text-lg font-semibold text-white hover:bg-[#5a74ff]"
                >
                  Run it here
                </button>
              ) : (
                <>
                  <p className="mx-auto mt-2 max-w-[440px] text-base text-[#dfe3f5]">
                    {demo.note ?? "For its users' safety, this one doesn't run inside other sites. It opens in its own page."}
                  </p>
                  <a
                    href={demo.url}
                    className="press mt-6 inline-block rounded-full bg-[#ffc53d] px-7 py-3.5 text-lg font-semibold text-[#080b16] hover:bg-white"
                  >
                    {demo.cta ?? `Open ${new URL(demo.url).hostname}`}
                  </a>
                </>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
