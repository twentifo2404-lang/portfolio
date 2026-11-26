import { useState, type CSSProperties } from "react";

type HillId = "golden" | "day" | "night";
type WaveId = "aurora" | "ember";
type PhotoId = "cat-headset" | "cat-coffee" | "cat-earth";
export type WallpaperId = HillId | WaveId | PhotoId;

/** Photo wallpapers, in /public/wallpapers. Clicking empty desktop space cycles through these. */
export const photoWallpapers: { id: PhotoId; label: string; src: string; position?: string }[] = [
  { id: "cat-headset", label: "Cat on Call", src: "/wallpapers/cat-headset.webp", position: "50% 30%" },
  { id: "cat-coffee", label: "Cat with Coffee", src: "/wallpapers/cat-coffee.webp", position: "50% 30%" },
  { id: "cat-earth", label: "Cat on Earth", src: "/wallpapers/cat-earth.webp" },
];

const isPhoto = (id: WallpaperId): id is PhotoId => photoWallpapers.some((p) => p.id === id);

export const wallpapers: { id: WallpaperId; label: string }[] = [
  ...photoWallpapers.map(({ id, label }) => ({ id, label })),
  { id: "aurora", label: "Aurora" },
  { id: "ember", label: "Ember" },
  { id: "golden", label: "Golden Hour" },
  { id: "day", label: "Daylight" },
  { id: "night", label: "Midnight" },
];

const palettes: Record<
  HillId,
  { sky: [string, string, string]; sun: string; hills: [string, string, string, string]; city: string; clouds: string }
> = {
  golden: {
    sky: ["#3b2c85", "#e8578a", "#ffc46b"],
    sun: "#fff1b8",
    hills: ["#7c3d7c", "#a7466f", "#2f6b4f", "#1f4d37"],
    city: "#4b2457",
    clouds: "#ffd9c2",
  },
  day: {
    sky: ["#1f6fd6", "#5aa9f2", "#bfe3ff"],
    sun: "#fffbe0",
    hills: ["#7aa6c9", "#5f9f6f", "#3f8f3a", "#2e7a2a"],
    city: "#5f88ad",
    clouds: "#ffffff",
  },
  night: {
    sky: ["#060b26", "#1b1f5c", "#4a3a8a"],
    sun: "#f4f1ff",
    hills: ["#1c1e4a", "#22285a", "#152a3a", "#0c1d27"],
    city: "#0b0f2e",
    clouds: "#8f8fc9",
  },
};

/** Original illustrated wallpaper: rolling hills with the KL skyline on the horizon. */
export function Wallpaper({ id, origin }: { id: WallpaperId; origin?: { x: number; y: number } }) {
  if (isPhoto(id)) return <Photos active={id} origin={origin} />;
  if (id === "aurora" || id === "ember") return <Waves id={id} />;
  return <Hills id={id} />;
}

/**
 * All photos stay mounted (so they're preloaded). A new photo is revealed in a circle that grows from
 * where the desktop was clicked, on top of the one it replaces.
 */
function Photos({ active, origin }: { active: PhotoId; origin?: { x: number; y: number } }) {
  const [shown, setShown] = useState({ active, prev: active });
  if (shown.active !== active) setShown({ active, prev: shown.active });
  const ox = origin ? `${origin.x}px` : "50%";
  const oy = origin ? `${origin.y}px` : "50%";
  return (
    <div className="absolute inset-0 isolate overflow-hidden bg-black" aria-hidden>
      {photoWallpapers.map((p) => {
        const isActive = p.id === shown.active;
        const isPrev = p.id === shown.prev && !isActive;
        return (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            key={p.id}
            src={p.src}
            alt=""
            draggable={false}
            // Drop the reveal once it has played, so nothing can ever replay it.
            onAnimationEnd={() => isActive && setShown((s) => ({ ...s, prev: s.active }))}
            className={`absolute inset-0 h-full w-full object-cover ${isActive && shown.prev !== shown.active ? "wp-reveal" : ""}`}
            style={
              {
                opacity: isActive || isPrev ? 1 : 0,
                zIndex: isActive ? 2 : isPrev ? 1 : 0,
                objectPosition: p.position ?? "50% 50%",
                "--rx": ox,
                "--ry": oy,
              } as CSSProperties
            }
          />
        );
      })}
      {/* Light vignette keeps the menu bar, labels and name readable on busy photos. */}
      <div className="absolute inset-0 z-[3] bg-[radial-gradient(ellipse_at_center,transparent_55%,rgba(0,0,0,.35))]" />
    </div>
  );
}

const waves: Record<WaveId, { bg: [string, string]; bands: [string, string][] }> = {
  aurora: {
    bg: ["#0c0a3e", "#3a1c71"],
    bands: [
      ["#6a5cff", "#2b1b8f"],
      ["#b44cff", "#5a23c8"],
      ["#ff5fa2", "#a52bd1"],
      ["#ff9a5a", "#ff4f8b"],
      ["#ffd36b", "#ff8a4c"],
    ],
  },
  ember: {
    bg: ["#1a0805", "#4a1208"],
    bands: [
      ["#7a1f12", "#3b0b06"],
      ["#c2361b", "#6e170b"],
      ["#f26a1b", "#b2300f"],
      ["#ffa23a", "#e5541a"],
      ["#ffe08a", "#ff9b3d"],
    ],
  },
};

/** Abstract layered colour waves. */
function Waves({ id }: { id: WaveId }) {
  const w = waves[id];
  const paths = [
    "M0 380C260 300 520 520 860 440s520-260 740-220V1000H0z",
    "M0 520c300-120 560 120 900 40s480-200 700-160v600H0z",
    "M0 640c240-60 520 160 860 80s500-180 740-140v420H0z",
    "M0 760c320-100 600 120 920 40s460-120 680-80v280H0z",
    "M0 880c280-60 620 80 940 20s440-60 660-40v140H0z",
  ];
  return (
    <div className="absolute inset-0 overflow-hidden" aria-hidden>
      <svg className="absolute inset-0 h-full w-full" viewBox="0 0 1600 1000" preserveAspectRatio="xMidYMid slice">
        <defs>
          <linearGradient id={`${id}-bg`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor={w.bg[0]} />
            <stop offset="1" stopColor={w.bg[1]} />
          </linearGradient>
          {w.bands.map(([a, b], i) => (
            <linearGradient key={i} id={`${id}-b${i}`} x1="0" y1="0" x2="1" y2="0.4">
              <stop offset="0" stopColor={a} />
              <stop offset="1" stopColor={b} />
            </linearGradient>
          ))}
          <filter id={`${id}-soft`} x="-10%" y="-10%" width="120%" height="120%">
            <feGaussianBlur stdDeviation="2" />
          </filter>
        </defs>
        <rect width="1600" height="1000" fill={`url(#${id}-bg)`} />
        <circle cx="1250" cy="220" r="320" fill={w.bands[2][0]} opacity=".25" filter={`url(#${id}-soft)`} />
        {paths.map((d, i) => (
          <path
            key={i}
            d={d}
            fill={`url(#${id}-b${i})`}
            opacity={0.92}
            style={{ filter: "drop-shadow(0 -12px 24px rgba(0,0,0,.25))" }}
          />
        ))}
      </svg>
      <div className="grain" />
    </div>
  );
}

function Hills({ id }: { id: HillId }) {
  const p = palettes[id];
  return (
    <div className="absolute inset-0 overflow-hidden" aria-hidden>
      <svg
        className="absolute inset-0 h-full w-full transition-opacity duration-700"
        viewBox="0 0 1600 1000"
        preserveAspectRatio="xMidYMid slice"
      >
        <defs>
          <linearGradient id="wp-sky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor={p.sky[0]} />
            <stop offset=".55" stopColor={p.sky[1]} />
            <stop offset="1" stopColor={p.sky[2]} />
          </linearGradient>
          <radialGradient id="wp-glow" cx=".5" cy=".5" r=".5">
            <stop offset="0" stopColor={p.sun} stopOpacity=".9" />
            <stop offset="1" stopColor={p.sun} stopOpacity="0" />
          </radialGradient>
          <linearGradient id="wp-h3" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor={p.hills[2]} />
            <stop offset="1" stopColor={p.hills[3]} />
          </linearGradient>
          <linearGradient id="wp-h4" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor={p.hills[3]} />
            <stop offset="1" stopColor="#0a1a10" />
          </linearGradient>
        </defs>

        <rect width="1600" height="1000" fill="url(#wp-sky)" />

        {id === "night" &&
          Array.from({ length: 90 }, (_, i) => (
            <circle
              key={i}
              cx={(i * 263) % 1600}
              cy={(i * 97) % 560}
              r={i % 7 === 0 ? 1.8 : 1}
              fill="white"
              className="star"
              style={{ animationDelay: `${(i % 10) * 0.4}s` }}
            />
          ))}

        <circle cx="1120" cy={id === "day" ? 230 : 560} r="260" fill="url(#wp-glow)" />
        <circle cx="1120" cy={id === "day" ? 230 : 560} r={id === "night" ? 46 : 70} fill={p.sun} />
        {id === "night" && <circle cx="1140" cy="548" r="44" fill={p.sky[1]} />}

        {/* KL skyline on the far horizon */}
        <g fill={p.city} opacity=".9">
          <rect x="300" y="560" width="26" height="80" />
          <rect x="332" y="590" width="40" height="50" />
          <rect x="380" y="540" width="22" height="100" />
          {/* twin towers */}
          <path d="M440 640V470l6-14 6 14v-12l5-20 5 20v12l6-14 6 14v170z" />
          <rect x="456" y="380" width="2" height="60" />
          <path d="M498 640V470l6-14 6 14v-12l5-20 5 20v12l6-14 6 14v170z" />
          <rect x="514" y="380" width="2" height="60" />
          <rect x="468" y="520" width="34" height="6" />
          {/* tower with ball */}
          <rect x="590" y="500" width="10" height="140" />
          <ellipse cx="595" cy="500" rx="16" ry="12" />
          <rect x="594" y="440" width="2" height="50" />
          <rect x="620" y="580" width="44" height="60" />
          <rect x="672" y="560" width="24" height="80" />
          <rect x="702" y="600" width="50" height="40" />
        </g>

        <path d="M0 640C220 560 420 600 640 620s460-80 700-70 260 40 260 40v410H0z" fill={p.hills[0]} opacity=".8" />
        <path d="M0 700c260-70 500-30 760 0s520-60 840-20v320H0z" fill={p.hills[1]} opacity=".85" />
        <path d="M0 760c300-90 620-60 900-20s500 10 700-30v290H0z" fill="url(#wp-h3)" />
        <path d="M0 860c240-60 560-70 860-30s520 40 740-10v180H0z" fill="url(#wp-h4)" />
      </svg>

      <div className="cloud" style={{ top: "12%", left: "8%", background: p.clouds, animationDuration: "140s" }} />
      <div className="cloud cloud-sm" style={{ top: "22%", left: "48%", background: p.clouds, animationDuration: "190s" }} />
      <div className="cloud" style={{ top: "6%", left: "70%", background: p.clouds, animationDuration: "220s" }} />
    </div>
  );
}
