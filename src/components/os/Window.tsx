"use client";

import { useRef, type ReactNode, type PointerEvent as ReactPointerEvent } from "react";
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
};

type Props = {
  win: WinState;
  title: string;
  focused: boolean;
  compact: boolean;
  bounds: { w: number; h: number };
  /** Space kept clear for the dock when a window fills the screen. */
  dockSpace: number;
  onFocus: () => void;
  onClose: () => void;
  onMinimize: () => void;
  onToggleMax: () => void;
  onMove: (patch: Partial<WinState>) => void;
  children: ReactNode;
};

const MIN_W = 320;
const MIN_H = 220;

export function Window({
  win,
  title,
  focused,
  compact,
  bounds,
  dockSpace,
  onFocus,
  onClose,
  onMinimize,
  onToggleMax,
  onMove,
  children,
}: Props) {
  const drag = useRef<{ mode: "move" | "resize"; sx: number; sy: number; x: number; y: number; w: number; h: number } | null>(null);
  const full = win.maximized || compact;

  const start = (mode: "move" | "resize", e: ReactPointerEvent) => {
    if (full || e.button !== 0) return;
    if ((e.target as HTMLElement).closest("button")) return;
    e.preventDefault();
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
    drag.current = { mode, sx: e.clientX, sy: e.clientY, x: win.x, y: win.y, w: win.w, h: win.h };
  };

  const move = (e: ReactPointerEvent) => {
    const d = drag.current;
    if (!d) return;
    const dx = e.clientX - d.sx;
    const dy = e.clientY - d.sy;
    if (d.mode === "move") {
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
  };

  const style = full
    ? { left: 0, top: 0, width: "100%", height: `calc(100% - ${dockSpace}px)`, zIndex: win.z }
    : { left: win.x, top: win.y, width: win.w, height: win.h, zIndex: win.z };

  return (
    <section
      role="dialog"
      aria-label={title}
      className={`window ${focused ? "window-focused" : ""} ${full ? "window-max" : ""}`}
      style={{ ...style, display: win.minimized ? "none" : undefined }}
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
          <button className="light light-close" aria-label="Close" onClick={onClose}>
            <X size={8} strokeWidth={3.5} />
          </button>
          <button className="light light-min" aria-label="Minimize" onClick={onMinimize}>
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
