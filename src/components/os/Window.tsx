"use client";

import { useEffect, useRef, useState, type CSSProperties, type ReactNode, type PointerEvent as ReactPointerEvent } from "react";
import { Minus, Plus, X } from "lucide-react";

export type WinState = {
  key: number;
  id: string;
  x: number;
  y: number;
  w: number;
  h: number;
  z: number;
  minimized: boolean;
  maximized: boolean;
  /** Screen point the window was launched from (a dock or desktop icon), so it can grow out of it. */
  origin?: { x: number; y: number };
};

type Props = {
  win: WinState;
  title: string;
  focused: boolean;
  compact: boolean;
  bounds: { w: number; h: number };
  /** Space kept clear for the dock when a window fills the screen. */
  dockSpace: number;
  /** Top offset of the desktop area (the menu bar height), to turn screen points into local ones. */
  topOffset: number;
  onFocus: () => void;
  onClose: () => void;
  onMinimize: () => void;
  onToggleMax: () => void;
  onMove: (patch: Partial<WinState>) => void;
  children: ReactNode;
};

const MIN_W = 320;
const MIN_H = 220;
const GENIE_MS = 520;
const CLOSE_MS = 200;

type Fx = "open" | "launch" | "genie-in" | "genie-out" | "closing" | null;

const calm = () => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

export function Window({
  win,
  title,
  focused,
  compact,
  bounds,
  dockSpace,
  topOffset,
  onFocus,
  onClose,
  onMinimize,
  onToggleMax,
  onMove,
  children,
}: Props) {
  const ref = useRef<HTMLElement>(null);
  const drag = useRef<{ mode: "move" | "resize"; sx: number; sy: number; x: number; y: number; w: number; h: number } | null>(null);
  const swing = useRef({ tilt: 0, target: 0, lastX: 0, lastT: 0, raf: 0 });
  const full = win.maximized || compact;

  const [fx, setFx] = useState<Fx>(win.origin ? "launch" : "open");
  const [genie, setGenie] = useState<{ tx: number; gy: number } | null>(null);

  // Restoring from the dock replays the genie in reverse.
  const [prevMin, setPrevMin] = useState(win.minimized);
  if (prevMin !== win.minimized) {
    setPrevMin(win.minimized);
    if (!win.minimized && genie) setFx("genie-out");
  }

  useEffect(() => {
    if (fx !== "open" && fx !== "launch" && fx !== "genie-out") return;
    const t = setTimeout(() => setFx(null), fx === "open" ? 240 : fx === "launch" ? 560 : GENIE_MS);
    return () => clearTimeout(t);
  }, [fx]);

  useEffect(() => () => cancelAnimationFrame(swing.current.raf), []);

  /* ───── swinging drag: the window hangs from the pointer and sways with its speed ───── */

  const runSwing = () => {
    const s = swing.current;
    s.target *= 0.86;
    s.tilt += (s.target - s.tilt) * 0.22;
    ref.current?.style.setProperty("--tilt", `${s.tilt.toFixed(3)}deg`);
    if (drag.current || Math.abs(s.tilt) > 0.02) s.raf = requestAnimationFrame(runSwing);
    else ref.current?.style.setProperty("--tilt", "0deg");
  };

  const start = (mode: "move" | "resize", e: ReactPointerEvent) => {
    if (full || e.button !== 0) return;
    if ((e.target as HTMLElement).closest("button")) return;
    e.preventDefault();
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
    drag.current = { mode, sx: e.clientX, sy: e.clientY, x: win.x, y: win.y, w: win.w, h: win.h };
    if (mode === "move" && !calm()) {
      const el = ref.current;
      if (el) {
        const r = el.getBoundingClientRect();
        el.style.setProperty("--pivot-x", `${e.clientX - r.left}px`);
        el.classList.add("window-lifted");
      }
      Object.assign(swing.current, { lastX: e.clientX, lastT: performance.now() });
      cancelAnimationFrame(swing.current.raf);
      swing.current.raf = requestAnimationFrame(runSwing);
    }
  };

  const move = (e: ReactPointerEvent) => {
    const d = drag.current;
    if (!d) return;
    const dx = e.clientX - d.sx;
    const dy = e.clientY - d.sy;
    if (d.mode === "move") {
      const s = swing.current;
      const now = performance.now();
      const vx = (e.clientX - s.lastX) / Math.max(now - s.lastT, 1);
      s.target = Math.max(-9, Math.min(9, s.target * 0.5 - vx * 4));
      s.lastX = e.clientX;
      s.lastT = now;
      onMove({
        x: Math.min(Math.max(d.x + dx, -d.w + 120), bounds.w - 120),
        y: Math.min(Math.max(d.y + dy, 0), bounds.h - 40),
      });
    } else {
      onMove({ w: Math.max(MIN_W, d.w + dx), h: Math.max(MIN_H, d.h + dy) });
    }
  };

  const end = () => {
    drag.current = null;
    ref.current?.classList.remove("window-lifted");
  };

  /* ───── minimize into the dock, close with a little implosion ───── */

  const minimize = () => {
    const el = ref.current;
    if (!el || calm()) return onMinimize();
    const r = el.getBoundingClientRect();
    const target =
      document.querySelector<HTMLElement>(`[data-dock-id="${CSS.escape(win.id)}"]`) ??
      document.querySelector<HTMLElement>("[data-dock-id='launchpad']");
    const t = target?.getBoundingClientRect();
    const cx = t ? t.left + t.width / 2 : window.innerWidth / 2;
    const cy = t ? t.top + t.height / 2 : window.innerHeight - 40;
    setGenie({ tx: cx - r.left, gy: cy - r.bottom });
    setFx("genie-in");
    setTimeout(() => {
      onMinimize();
      setFx(null);
    }, GENIE_MS);
  };

  const close = () => {
    if (calm()) return onClose();
    setFx("closing");
    setTimeout(onClose, CLOSE_MS);
  };

  const rect = full
    ? { left: 0, top: 0, width: "100%", height: `calc(100% - ${dockSpace}px)` }
    : { left: win.x, top: win.y, width: win.w, height: win.h };

  const fxVars: Record<string, string> = {};
  if (fx === "launch" && win.origin && !full) {
    fxVars["--ox"] = `${win.origin.x - (win.x + win.w / 2)}px`;
    fxVars["--oy"] = `${win.origin.y - topOffset - (win.y + win.h / 2)}px`;
  }
  if (genie) {
    fxVars["--tx"] = `${genie.tx}px`;
    fxVars["--gy"] = `${genie.gy}px`;
  }

  return (
    <section
      ref={ref}
      role="dialog"
      aria-label={title}
      className={[
        "window",
        focused && "window-focused",
        full && "window-max",
        fx === "open" && !full && "window-opening",
        fx === "launch" && (win.origin && !full ? "window-launch" : "window-opening"),
        fx === "genie-in" && "window-genie-in",
        fx === "genie-out" && "window-genie-out",
        fx === "closing" && "window-closing",
      ]
        .filter(Boolean)
        .join(" ")}
      style={{ ...rect, zIndex: win.z, display: win.minimized ? "none" : undefined, ...fxVars } as CSSProperties}
      onPointerDown={onFocus}
    >
      <header
        className="window-title"
        onPointerDown={(e) => start("move", e)}
        onPointerMove={move}
        onPointerUp={end}
        onPointerCancel={end}
        onDoubleClick={() => !compact && onToggleMax()}
      >
        <span className="traffic">
          <button className="light light-close" aria-label="Close" onClick={close}>
            <X size={8} strokeWidth={3.5} />
          </button>
          <button className="light light-min" aria-label="Minimize" onClick={minimize}>
            <Minus size={8} strokeWidth={3.5} />
          </button>
          <button
            className="light light-max"
            aria-label={win.maximized ? "Restore" : "Zoom"}
            onClick={onToggleMax}
            disabled={compact}
          >
            <Plus size={8} strokeWidth={3.5} />
          </button>
        </span>
        <span className="window-name">{title}</span>
      </header>
      <div className="window-body">{children}</div>
      {!full && (
        <div
          className="resize-handle"
          onPointerDown={(e) => start("resize", e)}
          onPointerMove={move}
          onPointerUp={end}
          onPointerCancel={end}
          aria-hidden
        />
      )}
    </section>
  );
}
