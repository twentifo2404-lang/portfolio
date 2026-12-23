import { useId, type ReactNode } from "react";
import {
  Bot,
  Briefcase,
  Heart,
  CalendarCheck,
  ChartLine,
  Coins,
  Dumbbell,
  FileCheck,
  FlaskConical,
  Gauge,
  Receipt,
  ShoppingCart,
  Smartphone,
  Stethoscope,
  Users,
  Wallet,
  type LucideIcon,
} from "lucide-react";
import type { Project } from "@/content/portfolio";

const projectGlyphs: Record<string, LucideIcon> = {
  coins: Coins,
  "file-check": FileCheck,
  "calendar-check": CalendarCheck,
  briefcase: Briefcase,
  heart: Heart,
  users: Users,
  stethoscope: Stethoscope,
  "line-chart": ChartLine,
  smartphone: Smartphone,
  receipt: Receipt,
  dumbbell: Dumbbell,
  flask: FlaskConical,
  bot: Bot,
  wallet: Wallet,
  gauge: Gauge,
  cart: ShoppingCart,
};

/**
 * App icon with desktop-OS proportions: a rounded square that fills ~82% of
 * the icon's box (the rest is breathing room + shadow), like modern Mac icons.
 */
export function MacIcon({
  size,
  background,
  children,
}: {
  size: number;
  background: string;
  children: ReactNode;
}) {
  const inner = Math.round(size * 0.82);
  return (
    <span className="mac-icon" style={{ width: size, height: size }}>
      <span
        className="mac-icon-face"
        style={{
          width: inner,
          height: inner,
          borderRadius: inner * 0.225,
          background,
          boxShadow: `0 ${Math.max(1, size * 0.02)}px ${Math.max(2, size * 0.05)}px rgb(0 0 0 / 0.28)`,
        }}
      >
        {children}
      </span>
    </span>
  );
}

/** A project's icon: its real logo when it has one, otherwise a glyph tile. */
export function AppTile({ project, size = 48 }: { project: Project; size?: number }) {
  const inner = Math.round(size * 0.82);
  if (project.logo) {
    const fit = project.logoFit ?? "cover";
    return (
      <MacIcon size={size} background={project.logoBg ?? "#fff"}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={project.logo}
          alt=""
          draggable={false}
          style={{
            width: fit === "cover" ? "100%" : inner * 0.78,
            height: fit === "cover" ? "100%" : inner * 0.78,
            objectFit: fit === "cover" ? "cover" : "contain",
          }}
        />
      </MacIcon>
    );
  }
  const Glyph = projectGlyphs[project.icon] ?? Briefcase;
  const [a, b] = project.colors;
  return (
    <MacIcon size={size} background={`linear-gradient(180deg, ${a} 0%, ${b} 100%)`}>
      <Glyph size={inner * 0.5} strokeWidth={2} color="white" />
    </MacIcon>
  );
}

/** Rounded-square tile for system items (terminal, contact…). */
export function SystemTile({
  children,
  colors,
  size = 48,
}: {
  children: ReactNode;
  colors: [string, string];
  size?: number;
}) {
  return (
    <MacIcon size={size} background={`linear-gradient(180deg, ${colors[0]} 0%, ${colors[1]} 100%)`}>
      {children}
    </MacIcon>
  );
}

/** A soft-blue folder with an engraved glyph on its front. */
export function FolderIcon({ size = 48, badge }: { size?: number; badge?: ReactNode }) {
  const id = useId();
  return (
    <span className="relative inline-block" style={{ width: size, height: size }}>
      <svg viewBox="0 0 100 100" width={size} height={size} aria-hidden>
        <defs>
          <linearGradient id={`${id}-back`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#4ea6ec" />
            <stop offset="1" stopColor="#3a90dd" />
          </linearGradient>
          <linearGradient id={`${id}-front`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#8fd1fd" />
            <stop offset="1" stopColor="#68b9f6" />
          </linearGradient>
          <filter id={`${id}-sh`} x="-10%" y="-10%" width="120%" height="130%">
            <feDropShadow dx="0" dy="1.5" stdDeviation="1.5" floodOpacity=".25" />
          </filter>
        </defs>
        <g filter={`url(#${id}-sh)`}>
          <path
            d="M8 22a5 5 0 0 1 5-5h21c1.6 0 3 .7 4 2l3 4h46a5 5 0 0 1 5 5v52a5 5 0 0 1-5 5H13a5 5 0 0 1-5-5z"
            fill={`url(#${id}-back)`}
          />
          <rect x="8" y="30" width="84" height="55" rx="5" fill={`url(#${id}-front)`} />
          <rect x="9" y="30.5" width="82" height="1.2" rx=".6" fill="white" opacity=".55" />
        </g>
      </svg>
      {badge && (
        <span
          className="folder-badge absolute grid place-items-center"
          style={{ left: 0, right: 0, top: size * 0.38, height: size * 0.42 }}
        >
          {badge}
        </span>
      )}
    </span>
  );
}

/** A white page with a folded corner, for text files. */
export function DocumentIcon({ size = 48, label = "TXT" }: { size?: number; label?: string }) {
  const id = useId();
  return (
    <svg viewBox="0 0 100 100" width={size} height={size} aria-hidden>
      <defs>
        <filter id={`${id}-sh`} x="-20%" y="-10%" width="140%" height="130%">
          <feDropShadow dx="0" dy="1.5" stdDeviation="1.5" floodOpacity=".3" />
        </filter>
        <linearGradient id={`${id}-fold`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#ffffff" />
          <stop offset="1" stopColor="#d9d9de" />
        </linearGradient>
      </defs>
      <g filter={`url(#${id}-sh)`}>
        <path d="M22 6h40l20 20v64a4 4 0 0 1-4 4H22a4 4 0 0 1-4-4V10a4 4 0 0 1 4-4z" fill="#fff" />
        <path d="M62 6v16a4 4 0 0 0 4 4h16z" fill={`url(#${id}-fold)`} />
      </g>
      {[38, 46, 54, 62].map((y, i) => (
        <rect key={y} x="28" y={y} width={i === 3 ? 26 : 44} height="3" rx="1.5" fill="#c7c7cc" />
      ))}
      <text x="50" y="84" textAnchor="middle" fontSize="11" fontWeight="700" fill="#8e8e93" fontFamily="system-ui, sans-serif">
        {label}
      </text>
    </svg>
  );
}

/** A wire-mesh waste bin. */
export function TrashIcon({ size = 48 }: { size?: number }) {
  const id = useId();
  return (
    <svg viewBox="0 0 100 100" width={size} height={size} aria-hidden>
      <defs>
        <linearGradient id={`${id}-body`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#c9ccd3" />
          <stop offset=".5" stopColor="#f4f5f7" />
          <stop offset="1" stopColor="#b9bdc6" />
        </linearGradient>
        <filter id={`${id}-sh`} x="-20%" y="-10%" width="140%" height="130%">
          <feDropShadow dx="0" dy="2" stdDeviation="2" floodOpacity=".3" />
        </filter>
      </defs>
      <g filter={`url(#${id}-sh)`}>
        <path d="M22 20h56l-6 70a4 4 0 0 1-4 3.6H32a4 4 0 0 1-4-3.6z" fill={`url(#${id}-body)`} opacity=".92" />
        <ellipse cx="50" cy="20" rx="29" ry="6" fill="#e9eaee" stroke="#a7abb4" strokeWidth="1.5" />
        <ellipse cx="50" cy="20" rx="25" ry="4" fill="#7d828c" opacity=".5" />
      </g>
      {[34, 42, 50, 58, 66].map((x) => (
        <line key={x} x1={x} y1="28" x2={x + (x - 50) * -0.05} y2="88" stroke="#9aa0aa" strokeWidth="1.4" opacity=".7" />
      ))}
      {[40, 54, 68, 82].map((y) => (
        <line key={y} x1="26" y1={y} x2="74" y2={y} stroke="#9aa0aa" strokeWidth="1" opacity=".45" />
      ))}
    </svg>
  );
}

/** The AimanOS logo: a diamond with an "A" cut in. `mono` draws it in the current text colour. */
export function Logo({ size = 22, mono = false }: { size?: number; mono?: boolean }) {
  const id = useId();
  const cut = "M16 8 23 23h-3.4l-1.4-3.2h-4.4L12.4 23H9zm0 6.2-1.4 3.4h2.8z";
  if (mono) {
    return (
      <svg viewBox="0 0 32 32" width={size} height={size} aria-hidden>
        <path d={`M16 1 31 16 16 31 1 16z${cut}`} fill="currentColor" fillRule="evenodd" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 32 32" width={size} height={size} aria-hidden>
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#fff3b0" />
          <stop offset=".5" stopColor="#f6b93b" />
          <stop offset="1" stopColor="#c27c0e" />
        </linearGradient>
      </defs>
      <path d="M16 1 31 16 16 31 1 16z" fill={`url(#${id})`} />
      <path d={cut} fill="#5a3500" opacity=".85" />
    </svg>
  );
}
