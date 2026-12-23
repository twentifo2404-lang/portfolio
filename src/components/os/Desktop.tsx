"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState, useSyncExternalStore, type ReactNode } from "react";
import { BatteryFull, Check, LayoutGrid, Power, Search, Wifi } from "lucide-react";
import { profile, projects, socials } from "@/content/portfolio";
import { getApp, type AppId, type OsApi, type OsEffect } from "./apps";
import { MatrixRain, useKonami, Warp } from "./effects";
import { Logo, MacIcon } from "./icons";
import { photoWallpapers, Wallpaper, wallpapers, type WallpaperId } from "./wallpaper";
import { Window, type WinState } from "./Window";

const MENU_H = 28;
const DOCK_SPACE = 92;

/* ───────── viewport + clock as external stores ───────── */

function subscribeResize(cb: () => void) {
  window.addEventListener("resize", cb);
  return () => window.removeEventListener("resize", cb);
}
const getViewport = () => `${window.innerWidth}x${window.innerHeight}`;
function useViewport() {
  const v = useSyncExternalStore(subscribeResize, getViewport, () => "1280x800");
  const [w, h] = v.split("x").map(Number);
  return { w, h };
}

function subscribeClock(cb: () => void) {
  const t = setInterval(cb, 1000);
  return () => clearInterval(t);
}
const fmtTime = () =>
  new Intl.DateTimeFormat("en-GB", {
    weekday: "short",
    day: "numeric",
    month: "short",
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
    timeZone: "Asia/Kuala_Lumpur",
  })
    .format(new Date())
    .replace(",", "")
    .replace(" at", "");
function useClock() {
  return useSyncExternalStore(subscribeClock, fmtTime, () => "");
}

/* ───────── what lives where ───────── */

const desktopFolders: AppId[] = ["about", "education", "background", "highlights", "projects", "contact", "readme"];
const projectIds = projects.map((p) => `project:${p.slug}` as AppId);
const dockApps: AppId[] = [
  "projects",
  "about",
  "terminal",
  ...projects.filter((p) => p.featured).map((p) => `project:${p.slug}` as AppId),
  "contact",
];
const searchable: AppId[] = [...desktopFolders, "terminal", "trash", ...projectIds];

type Phase = "booting" | "on" | "shutting" | "off";
type Menu = "logo" | "go" | "apps" | null;

/** Where and when the last click landed, so a window can grow out of the icon that opened it. */
const lastPress = { x: 0, y: 0, t: 0 };
const reducedMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

export default function Desktop() {
  const vp = useViewport();
  const compact = vp.w < 768;
  const area = { w: vp.w, h: vp.h - MENU_H };
  const clock = useClock();

  const [phase, setPhase] = useState<Phase>("booting");
  const [wins, setWins] = useState<WinState[]>([]);
  const [focused, setFocused] = useState<number | null>(null);
  const [selected, setSelected] = useState<AppId | null>(null);
  const [menu, setMenu] = useState<Menu>(null);
  const [ctx, setCtx] = useState<{ x: number; y: number } | null>(null);
  const [launchpad, setLaunchpad] = useState(false);
  const [spotlight, setSpotlight] = useState(false);
  const [wallpaper, setWallpaper] = useState<WallpaperId>(photoWallpapers[0].id);
  const [wpOrigin, setWpOrigin] = useState<{ x: number; y: number }>();
  const [effect, setEffect] = useState<OsEffect | "arrive" | null>(null);
  const rootRef = useRef<HTMLDivElement>(null);

  const topZ = (ws: WinState[]) => ws.reduce((m, w) => Math.max(m, w.z), 10) + 1;

  const closeOverlays = () => {
    setMenu(null);
    setCtx(null);
    setLaunchpad(false);
    setSpotlight(false);
  };

  const open = useCallback(
    (id: AppId) => {
      const app = getApp(id);
      if (!app) return;
      setMenu(null);
      setCtx(null);
      setLaunchpad(false);
      setSpotlight(false);
      const z = topZ(wins);
      const existing = wins.find((w) => w.id === id);
      if (existing) {
        setWins((ws) => ws.map((w) => (w.key === existing.key ? { ...w, minimized: false, z } : w)));
        setFocused(existing.key);
        return;
      }
      const aw = window.innerWidth;
      const ah = window.innerHeight - MENU_H - DOCK_SPACE;
      const w = Math.min(app.width, aw - 24);
      const h = Math.min(app.height, ah - 16);
      const offset = (wins.length % 6) * 26;
      const key = wins.reduce((m, x) => Math.max(m, x.key), 0) + 1;
      const origin = performance.now() - lastPress.t < 800 ? { x: lastPress.x, y: lastPress.y } : undefined;
      setWins((ws) => [
        ...ws,
        {
          key,
          id,
          w,
          h,
          x: Math.max(12, Math.round((aw - w) / 2) - 60 + offset),
          y: Math.max(10, Math.round((ah - h) / 2) - 10 + offset),
          z,
          minimized: false,
          maximized: false,
          origin,
        },
      ]);
      setFocused(key);
    },
    [wins],
  );

  const closeWin = (key: number) => setWins((ws) => ws.filter((w) => w.key !== key));
  const patchWin = (key: number, patch: Partial<WinState>) =>
    setWins((ws) => ws.map((w) => (w.key === key ? { ...w, ...patch } : w)));
  const focusWin = (key: number) => {
    if (focused === key) return;
    patchWin(key, { z: topZ(wins), minimized: false });
    setFocused(key);
  };

  useEffect(() => {
    if (phase !== "booting") return;
    const t = setTimeout(() => {
      setPhase("on");
      if (window.innerWidth >= 768) setTimeout(() => open("readme"), 400);
    }, 2400);
    return () => clearTimeout(t);
  }, [phase, open]);

  useEffect(() => {
    if (phase !== "shutting") return;
    const t = setTimeout(() => {
      setWins([]);
      setPhase("off");
    }, 1400);
    return () => clearTimeout(t);
  }, [phase]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setMenu(null);
        setCtx(null);
        setLaunchpad(false);
        setSpotlight(false);
      }
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setSpotlight((s) => !s);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  useEffect(() => {
    const press = (e: PointerEvent) => Object.assign(lastPress, { x: e.clientX, y: e.clientY, t: performance.now() });
    window.addEventListener("pointerdown", press, true);
    return () => window.removeEventListener("pointerdown", press, true);
  }, []);

  // Cursor light, dock glint and wallpaper parallax, written straight to the few elements that use them so
  // React never re-renders for it. Nothing is set on the root: Safari restarts var()-based animations
  // anywhere below an element whose inherited custom properties change.
  useEffect(() => {
    if (phase !== "on" || reducedMotion() || !window.matchMedia("(pointer: fine)").matches) return;
    const cur = { x: window.innerWidth / 2, y: window.innerHeight / 2 };
    const goal = { ...cur };
    let raf = 0;
    const tick = () => {
      cur.x += (goal.x - cur.x) * 0.12;
      cur.y += (goal.y - cur.y) * 0.12;
      const root = rootRef.current;
      if (root) {
        const px = (cur.x / window.innerWidth) * 2 - 1;
        const py = (cur.y / window.innerHeight) * 2 - 1;
        const wp = root.querySelector<HTMLElement>(".wp-parallax");
        if (wp) wp.style.transform = `translate3d(${(px * -16).toFixed(2)}px, ${(py * -12).toFixed(2)}px, 0)`;
        const light = root.querySelector<HTMLElement>(".cursor-light");
        if (light) light.style.backgroundPosition = `${(cur.x - 560).toFixed(1)}px ${(cur.y - 560).toFixed(1)}px`;
        const glint = root.querySelector<HTMLElement>(".dock-glint");
        if (glint) glint.style.backgroundPosition = `${(cur.x - glint.getBoundingClientRect().left - 140).toFixed(1)}px -140px`;
      }
      raf = Math.abs(goal.x - cur.x) + Math.abs(goal.y - cur.y) > 0.3 ? requestAnimationFrame(tick) : 0;
    };
    const onMove = (e: PointerEvent) => {
      goal.x = e.clientX;
      goal.y = e.clientY;
      if (!raf) raf = requestAnimationFrame(tick);
    };
    window.addEventListener("pointermove", onMove);
    return () => {
      window.removeEventListener("pointermove", onMove);
      cancelAnimationFrame(raf);
    };
  }, [phase]);

  const playEffect = useCallback((name: OsEffect) => {
    if (name === "collapse") {
      const root = document.querySelector(".desktop");
      if (!root) return;
      // Give every piece of the desktop its own fall: delay, spin and drift.
      root.querySelectorAll<HTMLElement>(".desk-icon, .window, .dock-icon, .menubar, .name-widget").forEach((el) => {
        el.style.setProperty("--fall-d", `${(Math.random() * 0.5).toFixed(2)}s`);
        el.style.setProperty("--fall-r", `${((Math.random() - 0.5) * 140).toFixed(0)}deg`);
        el.style.setProperty("--fall-x", `${((Math.random() - 0.5) * 220).toFixed(0)}px`);
      });
      setEffect("collapse");
      setTimeout(() => {
        setEffect(null);
        setWins([]);
        setPhase("booting");
      }, 3400);
      return;
    }
    setEffect(name);
    if (name === "barrelroll") setTimeout(() => setEffect(null), 1500);
  }, []);
  useKonami(() => phase === "on" && playEffect("barrelroll"));

  const visibleTop = wins.filter((w) => !w.minimized).sort((a, b) => b.z - a.z)[0];
  const activeKey = focused !== null && visibleTop?.key === focused ? focused : (visibleTop?.key ?? null);
  const activeWin = wins.find((w) => w.key === activeKey);
  const activeTitle = activeWin ? getApp(activeWin.id as AppId)?.title : "Finder";

  if (phase === "booting") return <BootScreen onSkip={() => setPhase("on")} />;
  if (phase === "off") return <OffScreen onPower={() => setPhase("booting")} />;

  const toggleMenu = (m: Menu) => {
    setCtx(null);
    setMenu((cur) => (cur === m ? null : m));
  };

  return (
    <div
      ref={rootRef}
      className={`desktop fixed inset-0 select-none overflow-hidden ${effect ? `fx-${effect}` : ""}`}
    >
      <div className="wp-parallax">
        <Wallpaper id={wallpaper} origin={wpOrigin} />
      </div>
      <div className="cursor-light" aria-hidden />

      {/* ───────── Menu bar ───────── */}
      <nav className="menubar" style={{ height: MENU_H }}>
        <button className={`mb-item ${menu === "logo" ? "mb-open" : ""}`} onClick={() => toggleMenu("logo")} aria-label="AimanOS menu">
          <Logo size={15} mono />
        </button>
        <span className="mb-item font-semibold">{activeTitle}</span>
        {!compact && (
          <>
            <button className={`mb-item ${menu === "go" ? "mb-open" : ""}`} onClick={() => toggleMenu("go")}>
              Go
            </button>
            <button className={`mb-item ${menu === "apps" ? "mb-open" : ""}`} onClick={() => toggleMenu("apps")}>
              Projects
            </button>
            <button className="mb-item" onClick={() => open("contact")}>
              Contact
            </button>
            <button className="mb-item" onClick={() => open("readme")}>
              Help
            </button>
          </>
        )}
        <span className="ml-auto flex items-center">
          {!compact && (
            <>
              <span className="mb-item !cursor-default" title="Fully charged">
                <BatteryFull size={17} />
              </span>
              <span className="mb-item !cursor-default" title="Connected">
                <Wifi size={15} />
              </span>
            </>
          )}
          <button className="mb-item" onClick={() => setSpotlight(true)} aria-label="Search (⌘K)">
            <Search size={14} />
          </button>
          <time className="mb-item !cursor-default tabular-nums" suppressHydrationWarning>
            {clock}
          </time>
        </span>

        {menu === "logo" && (
          <Dropdown left={6}>
            <button className="menu-item" onClick={() => open("about")}>About {profile.name.split(" ").slice(-2).join(" ")}</button>
            <button className="menu-item" onClick={() => open("readme")}>About AimanOS</button>
            <Link className="menu-item" href="/">Back to Portfolio</Link>
            <hr className="menu-sep" />
            <p className="menu-label">Wallpaper</p>
            {wallpapers.map((wp) => (
              <button key={wp.id} className="menu-item" onClick={() => { setWallpaper(wp.id); setMenu(null); }}>
                <span className="w-3">{wallpaper === wp.id && <Check size={12} />}</span>
                {wp.label}
              </button>
            ))}
            <hr className="menu-sep" />
            {socials.map((s) => (
              <a key={s.label} className="menu-item" href={s.href} target="_blank" rel="noreferrer">
                {s.label} ↗
              </a>
            ))}
            <hr className="menu-sep" />
            <button className="menu-item" onClick={() => { setMenu(null); setPhase("shutting"); }}>
              Shut Down…
            </button>
          </Dropdown>
        )}
        {menu === "go" && (
          <Dropdown left={150}>
            {[...desktopFolders, "terminal" as AppId, "trash" as AppId].map((id) => {
              const app = getApp(id)!;
              return (
                <button key={id} className="menu-item" onClick={() => open(id)}>
                  {app.icon(16)}
                  {app.title}
                </button>
              );
            })}
          </Dropdown>
        )}
        {menu === "apps" && (
          <Dropdown left={186}>
            {projectIds.map((id) => {
              const app = getApp(id)!;
              return (
                <button key={id} className="menu-item" onClick={() => open(id)}>
                  {app.icon(16)}
                  {app.title}
                </button>
              );
            })}
          </Dropdown>
        )}
      </nav>

      {/* ───────── Desktop surface ───────── */}
      <main
        className={`absolute inset-x-0 bottom-0 ${launchpad ? "launchpad-open" : ""}`}
        style={{ top: MENU_H }}
        onPointerDown={(e) => {
          if (e.target !== e.currentTarget && !(e.target as HTMLElement).classList.contains("icon-grid")) return;
          setSelected(null);
          // First click just dismisses an open menu, like on a Mac; otherwise it shows the next photo.
          if (menu || ctx || launchpad || spotlight) {
            closeOverlays();
            return;
          }
          if (e.button !== 0) return;
          const i = photoWallpapers.findIndex((p) => p.id === wallpaper);
          setWpOrigin({ x: e.clientX, y: e.clientY });
          setWallpaper(photoWallpapers[(i + 1) % photoWallpapers.length].id);
        }}
        onContextMenu={(e) => {
          if (e.target !== e.currentTarget && !(e.target as HTMLElement).classList.contains("icon-grid")) return;
          e.preventDefault();
          setMenu(null);
          setCtx({ x: Math.min(e.clientX, vp.w - 220), y: Math.min(e.clientY - MENU_H, area.h - 260) });
        }}
      >
        <div className={`icon-grid ${compact ? "icon-grid-compact" : ""}`}>
          {(compact ? [...desktopFolders, "terminal" as AppId, ...projectIds] : desktopFolders).map((id) => {
            const app = getApp(id)!;
            return (
              <button
                key={id}
                className={`desk-icon ${selected === id ? "desk-icon-selected" : ""}`}
                onClick={(e) => {
                  setSelected(id);
                  if (compact || window.matchMedia("(pointer: coarse)").matches || e.detail === 0) open(id);
                }}
                onDoubleClick={() => open(id)}
              >
                <span className="desk-icon-img">{app.icon(compact ? 60 : 64)}</span>
                <span className="desk-icon-label">{app.title}</span>
              </button>
            );
          })}
        </div>

        {!compact && (
          <div className="name-widget pointer-events-none absolute left-6" style={{ bottom: DOCK_SPACE + 10 }}>
            <p className="font-display text-5xl font-black leading-none tracking-tight">{profile.handle}</p>
            <p className="mt-2 text-sm font-medium text-white/85">{profile.role}</p>
          </div>
        )}

        {wins.map((w) => {
          const app = getApp(w.id as AppId);
          if (!app) return null;
          const api: OsApi = { open, close: () => closeWin(w.key), fx: playEffect };
          return (
            <Window
              key={w.key}
              win={w}
              title={app.title}
              focused={activeKey === w.key}
              compact={compact}
              bounds={area}
              dockSpace={DOCK_SPACE}
              topOffset={MENU_H}
              onFocus={() => focusWin(w.key)}
              onClose={() => closeWin(w.key)}
              onMinimize={() => {
                patchWin(w.key, { minimized: true });
                setFocused(null);
              }}
              onToggleMax={() => patchWin(w.key, { maximized: !w.maximized })}
              onMove={(p) => patchWin(w.key, p)}
            >
              {app.render(api)}
            </Window>
          );
        })}

        {ctx && (
          <div className="menu absolute" style={{ left: ctx.x, top: ctx.y, zIndex: 9000 }} onPointerDown={(e) => e.stopPropagation()}>
            <button className="menu-item" onClick={() => open("projects")}>Open Projects</button>
            <button className="menu-item" onClick={() => open("terminal")}>Open Terminal</button>
            <hr className="menu-sep" />
            <p className="menu-label">Change Wallpaper</p>
            {wallpapers.map((wp) => (
              <button key={wp.id} className="menu-item" onClick={() => { setWallpaper(wp.id); setCtx(null); }}>
                <span className="w-3">{wallpaper === wp.id && <Check size={12} />}</span>
                {wp.label}
              </button>
            ))}
          </div>
        )}
      </main>

      {/* ───────── Dock ───────── */}
      <Dock
        items={compact ? ["projects", "about", "terminal", "contact"] : dockApps}
        openIds={new Set(wins.map((w) => w.id))}
        onOpen={(id) => {
          const w = wins.find((x) => x.id === id);
          if (w && activeKey === w.key && !w.minimized) {
            patchWin(w.key, { minimized: true });
            setFocused(null);
          } else open(id);
        }}
        onLaunchpad={() => {
          setMenu(null);
          setLaunchpad((l) => !l);
        }}
        onTrash={() => open("trash")}
        compact={compact}
      />

      {launchpad && <Launchpad onOpen={open} onClose={() => setLaunchpad(false)} />}
      {spotlight && <Spotlight onOpen={open} onClose={() => setSpotlight(false)} />}

      {effect === "collapse" && (
        <div className="fx-panic">
          <div>
            <p className="text-lg font-semibold">AimanOS restarted because of a problem.</p>
            <p className="mt-2 text-sm text-white/55">Turns out this portfolio really was load-bearing.</p>
          </div>
        </div>
      )}
      {effect === "matrix" && <MatrixRain onExit={() => setEffect(null)} />}
      {effect === "warp" && <Warp
          onDone={() => {
            setEffect("arrive");
            setTimeout(() => setEffect(null), 1100);
          }}
        />}
      {phase === "shutting" && <div className="shutdown-fade" />}
    </div>
  );
}

/* ───────── pieces ───────── */

function Dropdown({ left, children }: { left: number; children: ReactNode }) {
  return (
    <div className="menu absolute" style={{ left, top: MENU_H - 2, zIndex: 9500 }} onPointerDown={(e) => e.stopPropagation()}>
      {children}
    </div>
  );
}

function Dock({
  items,
  openIds,
  onOpen,
  onLaunchpad,
  onTrash,
  compact,
}: {
  items: AppId[];
  openIds: Set<string>;
  onOpen: (id: AppId) => void;
  onLaunchpad: () => void;
  onTrash: () => void;
  compact: boolean;
}) {
  const [mouseX, setMouseX] = useState<number | null>(null);
  const base = compact ? 58 : 60;

  // Magnify icons near the pointer, like a real dock.
  const scaleFor = (el: HTMLElement | null) => {
    if (compact || mouseX === null || !el) return 1;
    const r = el.getBoundingClientRect();
    const d = Math.abs(mouseX - (r.left + r.width / 2));
    return 1 + Math.max(0, 1 - d / 150) * 0.55;
  };

  const all: { key: string; label: string; icon: ReactNode; open?: boolean; onClick: () => void }[] = [
    ...items.map((id) => {
      const app = getApp(id)!;
      return { key: id, label: app.title, icon: app.icon(base), open: openIds.has(id), onClick: () => onOpen(id) };
    }),
    {
      key: "launchpad",
      label: "All apps",
      icon: (
        <MacIcon size={base} background="linear-gradient(180deg,#9aa3b2,#4b5262)">
          <LayoutGrid size={base * 0.4} color="white" strokeWidth={2} />
        </MacIcon>
      ),
      onClick: onLaunchpad,
    },
  ];
  const trashApp = getApp("trash")!;

  return (
    <div className="dock-wrap" style={{ height: DOCK_SPACE }}>
      <div className="dock" onPointerMove={(e) => setMouseX(e.clientX)} onPointerLeave={() => setMouseX(null)}>
        <span className="dock-glint" aria-hidden />
        {all.map((it) => (
          <DockIcon key={it.key} id={it.key} label={it.label} open={it.open} onClick={it.onClick} scaleFor={scaleFor} base={base}>
            {it.icon}
          </DockIcon>
        ))}
        {!compact && (
          <>
            <span className="dock-sep" />
            <DockIcon id="trash" label="Recycle Bin" open={openIds.has("trash")} onClick={onTrash} scaleFor={scaleFor} base={base}>
              {trashApp.icon(base)}
            </DockIcon>
          </>
        )}
      </div>
    </div>
  );
}

function DockIcon({
  id,
  label,
  open,
  onClick,
  scaleFor,
  base,
  children,
}: {
  id: string;
  label: string;
  open?: boolean;
  onClick: () => void;
  scaleFor: (el: HTMLElement | null) => number;
  base: number;
  children: ReactNode;
}) {
  const [el, setEl] = useState<HTMLButtonElement | null>(null);
  const [bouncing, setBouncing] = useState(false);
  const s = scaleFor(el);
  return (
    <button
      ref={setEl}
      data-dock-id={id}
      className={`dock-icon ${bouncing ? "dock-bounce" : ""}`}
      onAnimationEnd={(e) => e.animationName === "dock-bounce" && setBouncing(false)}
      onClick={() => {
        // Launching an app that isn't running bounces it, like the real thing.
        if (!open && id !== "launchpad") setBouncing(true);
        onClick();
      }}
      aria-label={label}
      style={{ width: base * s, height: base * s }}
    >
      <span className="dock-tip">{label}</span>
      <span className="dock-img" style={{ transform: `scale(${s})` }}>
        {children}
      </span>
      {open && <span className="dock-dot" />}
    </button>
  );
}

function Launchpad({ onOpen, onClose }: { onOpen: (id: AppId) => void; onClose: () => void }) {
  const [q, setQ] = useState("");
  const ids = projectIds.filter((id) => getApp(id)!.title.toLowerCase().includes(q.toLowerCase()));
  return (
    <div className="launchpad" onPointerDown={(e) => e.target === e.currentTarget && onClose()}>
      <input
        autoFocus
        className="launchpad-search"
        placeholder="Search"
        value={q}
        onChange={(e) => setQ(e.target.value)}
        onKeyDown={(e) => e.key === "Enter" && ids[0] && onOpen(ids[0])}
      />
      <div className="launchpad-grid" onPointerDown={(e) => e.target === e.currentTarget && onClose()}>
        {ids.map((id) => {
          const app = getApp(id)!;
          return (
            <button key={id} className="launchpad-item" onClick={() => onOpen(id)}>
              {app.icon(84)}
              <span>{app.title}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

function Spotlight({ onOpen, onClose }: { onOpen: (id: AppId) => void; onClose: () => void }) {
  const [q, setQ] = useState("");
  const [idx, setIdx] = useState(0);
  const results = useMemo(() => {
    const t = q.trim().toLowerCase();
    return searchable.filter((id) => {
      if (!t) return true;
      const app = getApp(id)!;
      const p = projects.find((x) => `project:${x.slug}` === id);
      return (app.title + " " + (p ? `${p.tagline} ${p.stack.join(" ")} ${p.category}` : "")).toLowerCase().includes(t);
    });
  }, [q]);
  const sel = Math.min(idx, Math.max(results.length - 1, 0));

  return (
    <div className="spotlight-backdrop" onPointerDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className="spotlight">
        <div className="flex items-center gap-3 px-4">
          <Search size={20} className="text-slate-500" />
          <input
            autoFocus
            value={q}
            onChange={(e) => {
              setQ(e.target.value);
              setIdx(0);
            }}
            onKeyDown={(e) => {
              if (e.key === "ArrowDown") { e.preventDefault(); setIdx(Math.min(sel + 1, results.length - 1)); }
              if (e.key === "ArrowUp") { e.preventDefault(); setIdx(Math.max(sel - 1, 0)); }
              if (e.key === "Enter" && results[sel]) onOpen(results[sel]);
            }}
            placeholder="Search projects, skills, folders…"
            className="h-14 flex-1 bg-transparent text-xl text-slate-900 outline-none placeholder:text-slate-400"
          />
        </div>
        {results.length > 0 && (
          <div className="max-h-[320px] overflow-y-auto border-t border-black/10 p-1.5">
            {results.map((id, i) => {
              const app = getApp(id)!;
              const p = projects.find((x) => `project:${x.slug}` === id);
              return (
                <button
                  key={id}
                  className={`spot-row ${i === sel ? "spot-row-active" : ""}`}
                  onPointerEnter={() => setIdx(i)}
                  onClick={() => onOpen(id)}
                >
                  {app.icon(28)}
                  <span className="font-medium">{app.title}</span>
                  <span className="ml-auto truncate pl-4 text-xs opacity-70">{p ? p.tagline : "Folder"}</span>
                </button>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

function BootScreen({ onSkip }: { onSkip: () => void }) {
  return (
    <>
      <button className="fixed inset-0 grid place-items-center bg-black text-white" onClick={onSkip} aria-label="Skip startup">
        <div className="flex flex-col items-center">
          <span className="boot-logo">
            <Logo size={84} mono />
          </span>
          <div className="boot-progress mt-14">
            <span />
          </div>
        </div>
      </button>
      <Link className="boot-plain" href="/">
        In a hurry? Go back to the portfolio →
      </Link>
    </>
  );
}

function OffScreen({ onPower }: { onPower: () => void }) {
  return (
    <div className="fixed inset-0 grid place-items-center bg-black text-center text-white">
      <button className="power-btn" onClick={onPower} aria-label="Power on">
        <Power size={28} />
      </button>
      <p className="absolute bottom-16 left-0 right-0 text-sm text-white/40">Press to power on</p>
    </div>
  );
}
