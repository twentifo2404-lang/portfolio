"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type CSSProperties,
  type ElementType,
  type ReactNode,
  type RefObject,
} from "react";

/**
 * Motion helpers shared by the sample websites. No animation library: scroll position is read once per
 * frame, written to CSS variables, and the stylesheets do the rest.
 */

export function prefersReducedMotion() {
  return typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

/** True while the screen answers a media query. False on the server and while the page wakes up, so that is the case to write for first. */
export function useMedia(query: string) {
  const watch = useCallback(
    (onChange: () => void) => {
      const list = window.matchMedia(query);
      list.addEventListener("change", onChange);
      return () => list.removeEventListener("change", onChange);
    },
    [query],
  );
  return useSyncExternalStore(
    watch,
    () => window.matchMedia(query).matches,
    () => false,
  );
}

/* ───────── scroll progress ───────── */

type Range = "cover" | "contain";

type Scene = {
  el: HTMLElement;
  range: Range;
  smooth: number;
  target: number;
  value: number;
  cssVar: string | null;
  onProgress: RefObject<((p: number, el: HTMLElement) => void) | undefined>;
};

const scenes = new Set<Scene>();
const velocityListeners = new Set<(v: number) => void>();
let frame = 0;
let bound = false;
let lastY = 0;
let lastT = 0;
let velocity = 0;

function schedule() {
  if (!frame) frame = requestAnimationFrame(tick);
}

function tick(now: number) {
  frame = 0;
  let again = false;
  const vh = window.innerHeight;

  // Read every position first, then write, so the browser lays the page out once per frame.
  for (const s of scenes) {
    const r = s.el.getBoundingClientRect();
    const raw = s.range === "contain" ? -r.top / Math.max(1, r.height - vh) : (vh - r.top) / (vh + r.height);
    s.target = Math.min(1, Math.max(0, raw));
  }
  for (const s of scenes) {
    // The first reading lands exactly; easing only applies to movement after it.
    const next = s.smooth > 0 && s.value !== -1 ? s.value + (s.target - s.value) * s.smooth : s.target;
    const settled = Math.abs(s.target - next) < 0.0004;
    const value = settled ? s.target : next;
    if (!settled) again = true;
    if (value !== s.value || s.value === -1) {
      s.value = value;
      if (s.cssVar) s.el.style.setProperty(s.cssVar, value.toFixed(4));
      s.onProgress.current?.(value, s.el);
    }
  }

  if (velocityListeners.size) {
    const y = window.scrollY;
    const dt = Math.max(1, now - lastT);
    const instant = (y - lastY) / dt; // px per ms
    lastY = y;
    lastT = now;
    velocity += (instant - velocity) * 0.18;
    if (Math.abs(velocity) < 0.002) velocity = 0;
    else again = true;
    for (const fn of velocityListeners) fn(velocity);
  }

  if (again) schedule();
}

function bind() {
  if (bound) return;
  bound = true;
  lastY = window.scrollY;
  lastT = performance.now();
  window.addEventListener("scroll", schedule, { passive: true });
  window.addEventListener("resize", schedule);
  // Images and fonts arriving change where everything sits without a scroll event.
  new ResizeObserver(schedule).observe(document.body);
}

type ProgressOptions = {
  /** cover: 0 as the element's top enters the bottom of the screen, 1 as its bottom leaves the top.
   *  contain: for an element taller than the screen with a sticky child; 0 when it pins, 1 when it lets go. */
  range?: Range;
  /** 0 follows the scrollbar exactly; 0.1 or so eases behind it. */
  smooth?: number;
  /** The CSS variable to write. Pass null to only get the callback. */
  cssVar?: string | null;
  onProgress?: (p: number, el: HTMLElement) => void;
};

export function useScrollProgress(ref: RefObject<HTMLElement | null>, options: ProgressOptions = {}) {
  const { range = "cover", smooth = 0, cssVar = "--p", onProgress } = options;
  const callback = useRef(onProgress);
  useEffect(() => {
    callback.current = onProgress;
  });

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const scene: Scene = { el, range, smooth: prefersReducedMotion() ? 0 : smooth, target: 0, value: -1, cssVar, onProgress: callback };
    scenes.add(scene);
    bind();
    schedule();
    return () => {
      scenes.delete(scene);
    };
  }, [ref, range, smooth, cssVar]);
}

type SceneProps = ProgressOptions & {
  as?: ElementType;
  className?: string;
  style?: CSSProperties;
  id?: string;
  children?: ReactNode;
  "aria-labelledby"?: string;
  "aria-label"?: string;
};

/** An element that carries its own scroll progress as `--p` (0 to 1). */
export function ScrollScene({ as = "div", range, smooth, cssVar, onProgress, children, ...rest }: SceneProps) {
  const ref = useRef<HTMLDivElement>(null);
  useScrollProgress(ref, { range, smooth, cssVar, onProgress });
  const Tag = as as "div";
  return (
    <Tag ref={ref} {...rest}>
      {children}
    </Tag>
  );
}

/** Calls back every frame with the smoothed scroll speed in pixels per millisecond (negative going up). */
export function useScrollVelocity(listener: (v: number) => void) {
  const callback = useRef(listener);
  useEffect(() => {
    callback.current = listener;
  });
  useEffect(() => {
    const fn = (v: number) => callback.current(v);
    velocityListeners.add(fn);
    bind();
    return () => {
      velocityListeners.delete(fn);
    };
  }, []);
}

/* ───────── reveal on entering the screen ───────── */

type RevealProps = {
  as?: ElementType;
  className?: string;
  style?: CSSProperties;
  id?: string;
  children?: ReactNode;
  /** Shrinks the screen edge the element has to cross. The default waits until it is a little way in. */
  margin?: string;
  /** Keep toggling as it leaves and returns, instead of revealing once. */
  repeat?: boolean;
  "aria-labelledby"?: string;
  "aria-label"?: string;
};

/**
 * Sets `data-in` on the element when it scrolls into view. The stylesheet decides what that looks like;
 * hidden starting states belong inside `@media (scripting: enabled)` so the page still reads without JS.
 */
export function Reveal({ as = "div", margin = "0px 0px -14% 0px", repeat = false, children, ...rest }: RevealProps) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          el.setAttribute("data-in", "");
          if (!repeat) io.disconnect();
        } else if (repeat) {
          el.removeAttribute("data-in");
        }
      },
      { rootMargin: margin },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [margin, repeat]);
  const Tag = as as "div";
  return (
    <Tag ref={ref} data-reveal="" {...rest}>
      {children}
    </Tag>
  );
}

/** True while the element is on screen. For starting and stopping loops. */
export function useInView(ref: RefObject<HTMLElement | null>, margin = "0px") {
  const [inView, setInView] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting), { rootMargin: margin });
    io.observe(el);
    return () => io.disconnect();
  }, [ref, margin]);
  return inView;
}

/* ───────── springs ───────── */

type SpringOptions = { stiffness?: number; damping?: number; mass?: number };

/**
 * A damped spring that runs only while it is moving. `set` retargets it mid-flight and keeps its speed;
 * give it a `kick` (units a second) to send it off at a speed of your own, such as the speed of a drag just let go.
 */
export function createSpring(onUpdate: (value: number) => void, { stiffness = 170, damping = 22, mass = 1 }: SpringOptions = {}) {
  let value = 0;
  let target = 0;
  let speed = 0;
  let raf = 0;
  let last = 0;

  const step = (now: number) => {
    // Fixed small steps keep the spring stable when a frame is late.
    let dt = Math.min(0.064, (now - last) / 1000);
    last = now;
    while (dt > 0) {
      const h = Math.min(dt, 0.008);
      const force = -stiffness * (value - target) - damping * speed;
      speed += (force / mass) * h;
      value += speed * h;
      dt -= h;
    }
    if (Math.abs(speed) < 0.01 && Math.abs(value - target) < 0.01) {
      value = target;
      speed = 0;
      raf = 0;
      onUpdate(value);
      return;
    }
    onUpdate(value);
    raf = requestAnimationFrame(step);
  };

  return {
    set(next: number, kick?: number) {
      target = next;
      if (kick !== undefined) speed = kick;
      if (!raf) {
        last = performance.now();
        raf = requestAnimationFrame(step);
      }
    },
    jump(next: number) {
      value = target = next;
      speed = 0;
      onUpdate(value);
    },
    stop() {
      cancelAnimationFrame(raf);
      raf = 0;
    },
  };
}

/** Pulls its child a little towards the pointer and springs back. Mouse only. */
export function Magnetic({ children, strength = 0.28, className }: { children: ReactNode; strength?: number; className?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el || prefersReducedMotion() || !window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    let x = 0;
    let y = 0;
    const draw = () => {
      el.style.transform = `translate3d(${x.toFixed(2)}px, ${y.toFixed(2)}px, 0)`;
    };
    const sx = createSpring((v) => { x = v; draw(); }, { stiffness: 220, damping: 16 });
    const sy = createSpring((v) => { y = v; draw(); }, { stiffness: 220, damping: 16 });
    const move = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      sx.set((e.clientX - (r.left + r.width / 2) + x) * strength);
      sy.set((e.clientY - (r.top + r.height / 2) + y) * strength);
    };
    const leave = () => {
      sx.set(0);
      sy.set(0);
    };
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerleave", leave);
    return () => {
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerleave", leave);
      sx.stop();
      sy.stop();
    };
  }, [strength]);
  return (
    <span ref={ref} className={className} style={{ display: "inline-block", willChange: "transform" }}>
      {children}
    </span>
  );
}

/* ───────── time ───────── */

/** The current time, ticking. Null on the server and for the first paint, so the markup matches. */
export function useNow(everyMs = 1000) {
  const [now, setNow] = useState<Date | null>(null);
  useEffect(() => {
    const update = () => setNow(new Date());
    const first = setTimeout(update, 0);
    const id = setInterval(update, everyMs);
    return () => {
      clearTimeout(first);
      clearInterval(id);
    };
  }, [everyMs]);
  return now;
}

/** The parts of a moment as a clock on the wall in Kuala Lumpur shows them, whatever the visitor's own time zone. */
export function malaysiaTime(date: Date) {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Asia/Kuala_Lumpur",
    weekday: "short",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: false,
  }).formatToParts(date);
  const get = (type: string) => parts.find((p) => p.type === type)?.value ?? "";
  const weekday = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].indexOf(get("weekday"));
  return { weekday, hour: Number(get("hour")) % 24, minute: Number(get("minute")), second: Number(get("second")) };
}
