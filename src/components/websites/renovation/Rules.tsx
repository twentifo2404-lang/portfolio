"use client";

import { useEffect, useRef, useState, type MouseEvent, type PointerEvent } from "react";
import { prefersReducedMotion, Reveal } from "@/components/websites/motion";
import { Photo } from "@/components/websites/parts";
import { IMG, rules } from "./data";
import { SIDE_BY_SIDE } from "./media";
import { useRest } from "./rest";

/** The rule in front before the page knows where it has been scrolled to: the one whose photograph is his portrait. */
const AT_REST = 1;

/**
 * The three rules, and a photograph of Farid for each: at the survey, with the job half built, and on the afternoon before
 * handover. The room is the same in all three and only he and its fit-out change, so one is drawn across another.
 * The rule in front is the one being read. Scrolling says which that is: the first as the rules come up the screen, the
 * last as the diary under them comes into view. On a phone the photograph stays at the top while the rules pass under
 * it. Pointing at a rule, pressing it or tabbing to it puts it in front until the page is scrolled on.
 */
export function Rules() {
  const root = useRef<HTMLDivElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const cut = useRef<HTMLSpanElement>(null);
  const list = useRef<HTMLUListElement>(null);
  const [read, setRead] = useState(AT_REST);
  const reading = useRef(AT_REST);
  // What was picked holds until the scrolling says something new.
  const [picked, setPicked] = useState<number | null>(null);
  const active = picked ?? read;
  // The photographs lie on one another in the order they were last in front.
  const [shown, setShown] = useState(() => ({ now: AT_REST, was: AT_REST, pile: [...rules.keys()].filter((i) => i !== AT_REST).concat(AT_REST) }));
  if (shown.now !== active) setShown({ now: active, was: shown.now, pile: shown.pile.filter((i) => i !== active).concat(active) });

  useEffect(() => {
    const el = root.current;
    const picture = stage.current;
    const items = list.current?.children;
    if (!el || !picture || !items) return;
    const wide = window.matchMedia(SIDE_BY_SIDE);
    let frame = 0;
    const measure = () => {
      frame = 0;
      const was = reading.current;
      const screen = window.innerHeight;
      let next = 0;
      if (wide.matches) {
        // All three are in view together, so it goes by the block: still coming up, settled, or mostly gone off the top.
        const box = el.getBoundingClientRect();
        next = box.bottom < screen * (was === 2 ? 0.5 : 0.44) ? 2 : box.top < screen * (was >= 1 ? 0.46 : 0.4) ? 1 : 0;
      } else {
        // The last rule to have come two fifths of the way up what the photograph leaves of the screen, which is about where
        // the eye reads. On the tallest phones that still leaves the first in front when the photograph comes to rest.
        // One in front keeps its place a little longer.
        const under = picture.getBoundingClientRect().bottom;
        const line = under + (screen - under) * 0.4;
        for (let i = 1; i < items.length; i++) if (items[i].getBoundingClientRect().top <= line + (i <= was ? 24 : 0)) next = i;
      }
      if (next === was) return;
      reading.current = next;
      setRead(next);
      setPicked(null);
    };
    const onScroll = () => {
      frame ||= requestAnimationFrame(measure);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      cancelAnimationFrame(frame);
    };
  }, []);

  // The photograph that comes to the front is drawn across the one before it, from the side that time runs from.
  useEffect(() => {
    const picture = stage.current;
    if (!picture || shown.now === shown.was || prefersReducedMotion()) return;
    const box = picture.getBoundingClientRect();
    if (box.bottom < 0 || box.top > window.innerHeight) return;
    const forward = shown.now > shown.was;
    const timing = { duration: 640, easing: "cubic-bezier(0.77, 0, 0.175, 1)" };
    (picture.children[shown.now] as HTMLElement).animate(
      [{ clipPath: forward ? "inset(0 100% 0 0)" : "inset(0 0 0 100%)" }, { clipPath: "inset(0 0 0 0)" }],
      timing,
    );
    cut.current?.animate(
      [
        { transform: `translateX(${forward ? 0 : 100}%)`, opacity: 1 },
        { transform: `translateX(${forward ? 100 : 0}%)`, opacity: 1 },
      ],
      timing,
    );
  }, [shown]);

  const rest = useRest(setPicked);
  const ruleAt = (target: EventTarget, within: HTMLElement) => {
    const li = (target as Element).closest("li");
    return li ? Array.prototype.indexOf.call(within.children, li) : -1;
  };
  const onPointerMove = (event: PointerEvent<HTMLUListElement>) => {
    const i = ruleAt(event.target, event.currentTarget);
    rest.move(event, i === active ? -1 : i);
  };
  /** A press anywhere on a rule, unless it was the end of selecting some of its words. */
  const onClick = (event: MouseEvent<HTMLUListElement>) => {
    const i = ruleAt(event.target, event.currentTarget);
    if (i < 0 || window.getSelection()?.toString()) return;
    rest.forget();
    setPicked(i);
  };

  return (
    <div className="sp-who" ref={root}>
      <Reveal className="sp-farid">
        <div className="sp-farid-stage" ref={stage}>
          {rules.map((rule, i) => (
            <span key={rule.id} className="sp-farid-shot" style={{ zIndex: shown.pile.indexOf(i) }}>
              <Photo src={`${IMG}/${rule.photo}.webp`} alt={rule.alt} width={1470} height={980} />
            </span>
          ))}
          <span className="sp-farid-cut" ref={cut} aria-hidden="true" />
        </div>
      </Reveal>
      <p className="sp-farid-says">Farid Ismail, site supervisor. Fourteen years on site, the last six with Siap.</p>
      <div className="sp-rules">
        <h2 id="sp-how-title" className="sp-h2">
          How a job runs
        </h2>
        <ul ref={list} onPointerMove={onPointerMove} onPointerLeave={rest.forget} onClick={onClick}>
          {rules.map((rule, i) => (
            <li key={rule.id} data-on={i === active || undefined}>
              <h3>
                <button type="button" aria-current={i === active ? "true" : undefined} onFocus={() => setPicked(i)}>
                  {rule.name}
                </button>
              </h3>
              <p>{rule.text}</p>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
