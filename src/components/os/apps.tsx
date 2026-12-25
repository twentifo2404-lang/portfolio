"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import {
  ArrowLeft,
  ArrowRight,
  ExternalLink,
  Globe,
  GraduationCap,
  Lock,
  Mail,
  MessageCircle,
  MapPin,
  RotateCw,
  Sparkles,
  Terminal,
  Trophy,
  User,
  Briefcase,
} from "lucide-react";
import {
  education,
  experience,
  highlights,
  profile,
  projects,
  socials,
  stack,
  type Project,
  type TimelineItem,
} from "@/content/portfolio";
import { AgentPipeline } from "./AgentPipeline";
import { AppTile, DocumentIcon, FolderIcon, SystemTile, TrashIcon } from "./icons";

export type AppId =
  | "readme"
  | "about"
  | "education"
  | "background"
  | "highlights"
  | "projects"
  | "contact"
  | "terminal"
  | "trash"
  | `project:${string}`;

export type OsEffect = "matrix" | "collapse" | "barrelroll" | "warp";

export type OsApi = {
  open: (id: AppId) => void;
  close: () => void;
  /** Play a full-screen effect (the terminal's easter eggs). */
  fx: (name: OsEffect) => void;
};

type AppDef = {
  title: string;
  icon: (size: number) => ReactNode;
  width: number;
  height: number;
  render: (os: OsApi) => ReactNode;
};

const findProject = (slug: string) => projects.find((p) => p.slug === slug);

export function getApp(id: AppId): AppDef | null {
  if (id.startsWith("project:")) {
    const project = findProject(id.slice("project:".length));
    if (!project) return null;
    return {
      title: project.name,
      icon: (s) => <AppTile project={project} size={s} />,
      width: 760,
      height: 560,
      render: () => <ProjectApp project={project} />,
    };
  }
  return systemApps[id as keyof typeof systemApps] ?? null;
}

const g = (Icon: typeof User, s: number) => <Icon size={s * 0.4} strokeWidth={2.4} />;
const w = (Icon: typeof User, s: number) => <Icon size={s * 0.42} strokeWidth={2} color="white" />;

export const systemApps = {
  readme: {
    title: "README.txt",
    icon: (s: number) => <DocumentIcon size={s} />,
    width: 480,
    height: 400,
    render: (os: OsApi) => <ReadmeApp os={os} />,
  },
  about: {
    title: "About Me",
    icon: (s: number) => <FolderIcon size={s} badge={g(User, s)} />,
    width: 620,
    height: 520,
    render: () => <AboutApp />,
  },
  education: {
    title: "Education",
    icon: (s: number) => <FolderIcon size={s} badge={g(GraduationCap, s)} />,
    width: 560,
    height: 440,
    render: () => <TimelineApp items={education} icon={<GraduationCap size={18} />} />,
  },
  background: {
    title: "Background",
    icon: (s: number) => <FolderIcon size={s} badge={g(Briefcase, s)} />,
    width: 600,
    height: 520,
    render: () => <TimelineApp items={experience} icon={<Briefcase size={18} />} />,
  },
  highlights: {
    title: "Highlights",
    icon: (s: number) => <FolderIcon size={s} badge={g(Trophy, s)} />,
    width: 640,
    height: 540,
    render: (os: OsApi) => <HighlightsApp os={os} />,
  },
  projects: {
    title: "Projects",
    icon: (s: number) => <FolderIcon size={s} badge={g(Sparkles, s)} />,
    width: 760,
    height: 520,
    render: (os: OsApi) => <ProjectsApp os={os} />,
  },
  contact: {
    title: "Contact",
    icon: (s: number) => <SystemTile size={s} colors={["#5fb4ff", "#1468e0"]}>{w(Mail, s)}</SystemTile>,
    width: 460,
    height: 480,
    render: () => <ContactApp />,
  },
  terminal: {
    title: "Terminal",
    icon: (s: number) => <SystemTile size={s} colors={["#4a4a50", "#1c1c1e"]}><Terminal size={s * 0.42} color="#f5f5f7" strokeWidth={2.2} /></SystemTile>,
    width: 620,
    height: 400,
    render: (os: OsApi) => <TerminalApp os={os} />,
  },
  trash: {
    title: "Recycle Bin",
    icon: (s: number) => <TrashIcon size={s} />,
    width: 520,
    height: 400,
    render: () => <TrashApp />,
  },
} satisfies Record<string, AppDef>;

/* ───────────────────────── README ───────────────────────── */

function ReadmeApp({ os }: { os: OsApi }) {
  return (
    <div className="notepad h-full">
      <div className="notepad-menu">File&nbsp;&nbsp; Edit&nbsp;&nbsp; Format&nbsp;&nbsp; View&nbsp;&nbsp; Help</div>
      <div className="notepad-body">
        <p>Hey, I&apos;m {profile.name.split(" ").slice(-2).join(" ")} 👋</p>
        <p>Welcome to AimanOS, my portfolio disguised as a desktop.</p>
        <p>
          • Double-click a folder on the desktop (or tap, on a phone) to look inside.
          <br />• Every app in the Dock is something I built. Click the grid icon to see them all.
          <br />• Press <b>⌘K</b> to search. Click any empty spot on the desktop for a new wallpaper.
          <br />• Feeling nerdy? Open the Terminal and type <b>help</b>.
        </p>
        <p className="flex flex-wrap gap-2 pt-1">
          <button className="btn-os" onClick={() => os.open("projects")}>Open Projects</button>
          <button className="btn-os" onClick={() => os.open("about")}>About me</button>
        </p>
      </div>
    </div>
  );
}

/* ───────────────────────── About ───────────────────────── */

function AboutApp() {
  return (
    <div className="pane">
      <div className="flex items-center gap-4">
        {profile.photo ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={profile.photo} alt={profile.name} className="avatar object-cover" />
        ) : (
          <div className="avatar">NA</div>
        )}
        <div>
          <h2 className="text-xl font-bold tracking-tight">{profile.name}</h2>
          <p className="text-sm text-slate-600">{profile.role}</p>
          <p className="mt-1 flex items-center gap-1 text-xs text-slate-500">
            <MapPin size={12} /> {profile.location}
          </p>
        </div>
      </div>
      <p className="mt-4 rounded-lg bg-amber-50 px-3 py-2 text-sm font-medium text-amber-900 ring-1 ring-amber-200">
        {profile.tagline}
      </p>
      <div className="mt-4 space-y-3 text-[14px] leading-relaxed text-slate-700">
        {profile.about.map((p) => (
          <p key={p}>{p}</p>
        ))}
      </div>
      <h3 className="section-label mt-5">Tools I reach for</h3>
      <Chips items={stack} />
      <h3 className="section-label mt-5">Languages</h3>
      <Chips items={profile.languages} />
    </div>
  );
}

/* ─────────────────────── Timeline (edu / work) ─────────────────────── */

function TimelineApp({ items, icon }: { items: TimelineItem[]; icon: ReactNode }) {
  return (
    <div className="pane">
      <ol className="relative ml-3 border-l-2 border-dashed border-slate-300">
        {items.map((item) => (
          <li key={item.title + item.org} className="mb-5 ml-6">
            <span className="absolute -left-[15px] grid h-7 w-7 place-items-center rounded-full bg-white text-indigo-600 shadow ring-1 ring-slate-200">
              {icon}
            </span>
            <p className="text-xs font-semibold uppercase tracking-wider text-indigo-600">{item.period}</p>
            <h3 className="font-bold text-slate-900">{item.title}</h3>
            <p className="text-sm font-medium text-slate-600">{item.org}</p>
            {item.detail && <p className="mt-1 text-sm leading-relaxed text-slate-600">{item.detail}</p>}
            {item.points && (
              <ul className="mt-1.5 list-disc space-y-1 pl-4 text-sm leading-relaxed text-slate-600">
                {item.points.map((pt) => (
                  <li key={pt}>{pt}</li>
                ))}
              </ul>
            )}
            {item.link && (
              <a
                href={item.link.href}
                target="_blank"
                rel="noreferrer"
                className="mt-1.5 inline-flex items-center gap-1 text-sm font-medium text-[#0a7cff] hover:underline"
              >
                {item.link.label} <ExternalLink size={12} />
              </a>
            )}
          </li>
        ))}
      </ol>
    </div>
  );
}

/* ───────────────────────── Highlights ───────────────────────── */

function HighlightsApp({ os }: { os: OsApi }) {
  return (
    <div className="pane">
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {highlights.map((h) => (
          <div key={h.label} className="stat-card">
            <p className="text-2xl font-black tracking-tight">{h.stat}</p>
            <p className="text-xs leading-snug opacity-80">{h.label}</p>
          </div>
        ))}
      </div>
      <h3 className="section-label mt-6">Featured work</h3>
      <div className="mt-2 grid gap-2">
        {projects
          .filter((p) => p.featured)
          .map((p) => (
            <button key={p.slug} className="row-link" onClick={() => os.open(`project:${p.slug}`)}>
              <AppTile project={p} size={38} />
              <span className="min-w-0 flex-1 text-left">
                <span className="block font-semibold text-slate-900">{p.name}</span>
                <span className="block truncate text-sm text-slate-600">{p.tagline}</span>
              </span>
              <ArrowRight size={16} className="text-slate-400" />
            </button>
          ))}
      </div>
    </div>
  );
}

/* ───────────────────────── Projects folder ───────────────────────── */

const allCategories = ["All", "Web3", "AI", "Product", "Mobile", "Engineering"] as const;
/** Only categories that still have a project on show. */
const categories = allCategories.filter((c) => c === "All" || projects.some((p) => p.category === c));

function ProjectsApp({ os }: { os: OsApi }) {
  const [filter, setFilter] = useState<(typeof allCategories)[number]>("All");
  const shown = projects.filter((p) => filter === "All" || p.category === filter);
  return (
    <div className="flex h-full">
      <aside className="explorer-side hidden sm:block">
        <p className="section-label mb-2">Filter</p>
        {categories.map((c) => (
          <button
            key={c}
            onClick={() => setFilter(c)}
            className={`side-item ${filter === c ? "side-item-active" : ""}`}
          >
            {c}
            <span className="ml-auto text-xs opacity-60">
              {c === "All" ? projects.length : projects.filter((p) => p.category === c).length}
            </span>
          </button>
        ))}
      </aside>
      <div className="min-w-0 flex-1 overflow-auto p-4">
        <div className="mb-3 flex gap-1 overflow-x-auto sm:hidden">
          {categories.map((c) => (
            <button key={c} onClick={() => setFilter(c)} className={`chip ${filter === c ? "chip-active" : ""}`}>
              {c}
            </button>
          ))}
        </div>
        <div className="grid grid-cols-[repeat(auto-fill,minmax(110px,1fr))] gap-2">
          {shown.map((p) => (
            <button
              key={p.slug}
              className="explorer-item"
              onDoubleClick={() => os.open(`project:${p.slug}`)}
              onClick={(e) => {
                if (e.detail === 1 && window.matchMedia("(pointer: coarse)").matches) os.open(`project:${p.slug}`);
              }}
              onKeyDown={(e) => e.key === "Enter" && os.open(`project:${p.slug}`)}
            >
              <AppTile project={p} size={52} />
              <span className="mt-2 text-center text-[13px] font-medium leading-tight text-slate-800">{p.name}</span>
              <span className="mt-0.5 text-[11px] text-slate-500">{p.category}</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

/* ───────────────────────── Project "browser" ───────────────────────── */

function ProjectApp({ project }: { project: Project }) {
  const [tab, setTab] = useState<"overview" | "live">("overview");
  const [reloadKey, setReloadKey] = useState(0);
  const address = tab === "live" && project.url ? project.url : `aiman://projects/${project.slug}`;

  return (
    <div className="flex h-full flex-col bg-white">
      <div className="browser-bar">
        <button className="browser-nav" aria-label="Back" onClick={() => setTab("overview")} disabled={tab === "overview"}>
          <ArrowLeft size={15} />
        </button>
        <button
          className="browser-nav"
          aria-label="Forward"
          onClick={() => setTab("live")}
          disabled={!project.embeddable || tab === "live"}
        >
          <ArrowRight size={15} />
        </button>
        <button className="browser-nav" aria-label="Reload" onClick={() => setReloadKey((k) => k + 1)}>
          <RotateCw size={14} />
        </button>
        <div className="browser-address">
          {project.url && tab === "live" ? <Lock size={12} className="text-emerald-600" /> : <Globe size={12} />}
          <span className="truncate">{address}</span>
        </div>
        {project.url && (
          <a className="btn-os btn-primary !py-1" href={project.url} target="_blank" rel="noreferrer">
            Open <ExternalLink size={13} />
          </a>
        )}
      </div>

      {tab === "live" && project.url ? (
        <iframe
          key={reloadKey}
          src={project.url}
          title={`${project.name} live preview`}
          className="min-h-0 flex-1 border-0"
          loading="lazy"
          sandbox="allow-scripts allow-same-origin allow-forms allow-popups"
        />
      ) : (
        <div key={reloadKey} className="min-h-0 flex-1 overflow-auto">
          <div
            className="project-hero"
            style={{ background: `linear-gradient(135deg, ${project.colors[0]}, ${project.colors[1]})` }}
          >
            <AppTile project={project} size={72} />
            <div className="min-w-0">
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-white/80">
                {project.category} · {project.year}
              </p>
              <h2 className="text-2xl font-black tracking-tight text-white drop-shadow sm:text-3xl">{project.name}</h2>
              <p className="text-sm font-medium text-white/90">{project.tagline}</p>
            </div>
          </div>
          <div className="space-y-4 p-5">
            {project.description.map((d) => (
              <p key={d} className="text-[14px] leading-relaxed text-slate-700">
                {d}
              </p>
            ))}
            {project.pipeline && <AgentPipeline pipeline={project.pipeline} />}
            {project.screenshots && project.screenshots.length > 0 && <Screenshots shots={project.screenshots} />}
            <div>
              <h3 className="section-label">My role</h3>
              <p className="text-sm font-medium text-slate-800">{project.role}</p>
            </div>
            <div>
              <h3 className="section-label">Built with</h3>
              <Chips items={project.stack} />
            </div>
            {project.note && (
              <p className="rounded-md bg-slate-100 px-3 py-2 text-xs text-slate-600 ring-1 ring-slate-200">
                {project.note}
              </p>
            )}
            <div className="flex flex-wrap gap-2 pt-1">
              {project.url && (
                <a className="btn-os btn-primary" href={project.url} target="_blank" rel="noreferrer">
                  Launch live site <ExternalLink size={14} />
                </a>
              )}
              {project.embeddable && (
                <button className="btn-os" onClick={() => setTab("live")}>
                  Preview here
                </button>
              )}
              {project.link && (
                <a className="btn-os" href={project.link.href} target="_blank" rel="noreferrer">
                  {project.link.label} <ExternalLink size={14} />
                </a>
              )}
              {project.repo && (
                <a className="btn-os" href={project.repo} target="_blank" rel="noreferrer">
                  Source code <ExternalLink size={14} />
                </a>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

/** A main screenshot with thumbnails underneath; click the main one to open it full size. */
function Screenshots({ shots }: { shots: NonNullable<Project["screenshots"]> }) {
  const [active, setActive] = useState(0);
  const shot = shots[active];

  return (
    <div>
      <h3 className="section-label">Screenshots</h3>
      <a
        href={shot.src}
        target="_blank"
        rel="noreferrer"
        className="block overflow-hidden rounded-lg ring-1 ring-slate-200 transition hover:ring-slate-400"
        title="Open full size"
      >
        {/* eslint-disable-next-line @next/next/no-img-element -- static export: no image optimizer */}
        <img src={shot.src} alt={shot.alt} className="block h-auto w-full" />
      </a>
      {shots.length > 1 && (
        <div className="mt-2 flex flex-wrap gap-2">
          {shots.map((s, i) => (
            <button
              key={s.src}
              onClick={() => setActive(i)}
              aria-label={`Show screenshot ${i + 1}`}
              aria-pressed={i === active}
              className={`w-24 overflow-hidden rounded-md ring-2 transition ${
                i === active ? "ring-blue-500" : "ring-transparent opacity-70 hover:opacity-100"
              }`}
            >
              {/* eslint-disable-next-line @next/next/no-img-element -- static export: no image optimizer */}
              <img src={s.src} alt="" className="block h-auto w-full" loading="lazy" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

/* ───────────────────────── Contact ───────────────────────── */

function ContactApp() {
  return (
    <div className="pane">
      <h2 className="text-lg font-bold">Let&apos;s talk</h2>
      <p className="mt-1 text-sm text-slate-600">
        Building something, hiring, or just want to say hi? Find me here:
      </p>
      <div className="mt-4 grid gap-2">
        {socials.map((s) => (
          <a
            key={s.label}
            href={s.href}
            target={s.href.startsWith("mailto:") ? undefined : "_blank"}
            rel="noreferrer"
            className="row-link"
          >
            {s.label === "Email" ? (
              <Mail size={18} className="text-[#0a7cff]" />
            ) : s.label === "WhatsApp" ? (
              <MessageCircle size={18} className="text-[#0a7cff]" />
            ) : (
              <Globe size={18} className="text-[#0a7cff]" />
            )}
            <span className="flex-1 font-medium text-slate-800">{s.label}</span>
            <span className="text-sm text-slate-500">{s.handle}</span>
            <ExternalLink size={14} className="text-slate-400" />
          </a>
        ))}
      </div>
    </div>
  );
}

/* ───────────────────────── Recycle Bin ───────────────────────── */

const trash = [
  { name: "zahab-licensed-exchange-plan.docx", why: "Too heavy for an MVP. Non-custodial won." },
  { name: "netlify.toml", why: "Moved everything to Vercel." },
  { name: "process_engineer_career.dwg", why: "Coherent was great. Shipping software was greater." },
  { name: "healing-chamber-booking/", why: "An early prototype. Lessons recycled into IBY Badminton." },
  { name: "sleep_schedule.ics", why: "Corrupted. 1,900 commits will do that." },
];

function TrashApp() {
  return (
    <div className="pane !p-0">
      <table className="w-full text-left text-sm">
        <thead className="sticky top-0 bg-slate-100 text-xs uppercase tracking-wider text-slate-500">
          <tr>
            <th className="px-4 py-2 font-semibold">Name</th>
            <th className="px-4 py-2 font-semibold">Why it&apos;s here</th>
          </tr>
        </thead>
        <tbody>
          {trash.map((t) => (
            <tr key={t.name} className="border-t border-slate-100 hover:bg-indigo-50/60">
              <td className="px-4 py-2 font-mono text-[12px] text-slate-800">{t.name}</td>
              <td className="px-4 py-2 text-slate-600">{t.why}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/* ───────────────────────── Terminal ───────────────────────── */

type Line = { kind: "in" | "out"; text: string };

const banner: Line[] = [
  { kind: "out", text: "AimanOS terminal v1.0. Type 'help' to see what I can do." },
];

function runCommand(raw: string, os: OsApi): string[] | "clear" {
  const [cmd, ...args] = raw.trim().split(/\s+/);
  const arg = args.join(" ").toLowerCase();
  switch ((cmd ?? "").toLowerCase()) {
    case "":
      return [];
    case "help":
      return [
        "whoami        who's behind this desktop",
        "ls            list my projects",
        "open <name>   open a project, folder or app (e.g. open zahab)",
        "stack         tools I use",
        "stats         the numbers",
        "contact       how to reach me",
        "clear         clean the screen",
        "exit          close the terminal",
        "",
        "matrix        follow the green rain",
        "warp          jump to lightspeed",
        "barrelroll    do a barrel roll",
        "…and one command you really shouldn't run as root.",
      ];
    case "whoami":
      return [profile.name, profile.role, "", profile.tagline];
    case "ls":
      return projects.map((p) => `${p.slug.padEnd(20)} ${p.tagline}`);
    case "stack":
      return [stack.join(" · ")];
    case "stats":
      return highlights.map((h) => `${h.stat.padEnd(9)} ${h.label}`);
    case "contact":
      return socials.map((s) => `${s.label.padEnd(10)} ${s.handle.padEnd(20)} ${s.href}`);
    case "clear":
      return "clear";
    case "exit":
      os.close();
      return [];
    case "open": {
      if (!arg) return ["usage: open <name>"];
      const project = projects.find((p) => p.slug.includes(arg) || p.name.toLowerCase().includes(arg));
      if (project) {
        os.open(`project:${project.slug}`);
        return [`opening ${project.name}…`];
      }
      if (arg in systemApps) {
        os.open(arg as AppId);
        return [`opening ${arg}…`];
      }
      return [`open: '${arg}' not found. Try 'ls'.`];
    }
    case "matrix":
      os.fx("matrix");
      return ["entering the rain… click anywhere or press Esc to come back."];
    case "warp":
    case "hyperspace":
      os.fx("warp");
      return ["punch it 🚀"];
    case "barrelroll":
    case "roll":
      os.fx("barrelroll");
      return ["wheeee!"];
    case "sudo":
      if (/^rm\s+-(rf|fr)\b/.test(args.join(" ").toLowerCase())) {
        os.fx("collapse");
        return ["removing /System…", "removing /Projects…", "removing /gravity…", "uh oh."];
      }
      return ["Nice try. But if you want root access, try hiring me instead 😉"];
    case "rm":
      return ["Permission denied: this portfolio is load-bearing."];
    default:
      return [`command not found: ${cmd}. Type 'help'.`];
  }
}

function TerminalApp({ os }: { os: OsApi }) {
  const [lines, setLines] = useState<Line[]>(banner);
  const [input, setInput] = useState("");
  const [history, setHistory] = useState<string[]>([]);
  const [cursor, setCursor] = useState(-1);
  const endRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ block: "end" });
  }, [lines]);

  const submit = () => {
    const result = runCommand(input, os);
    if (result === "clear") setLines([]);
    else setLines((l) => [...l, { kind: "in", text: input }, ...result.map((text) => ({ kind: "out" as const, text }))]);
    if (input.trim()) setHistory((h) => [input, ...h]);
    setCursor(-1);
    setInput("");
  };

  return (
    <div className="terminal" onClick={() => inputRef.current?.focus()}>
      {lines.map((l, i) => (
        <div key={i} className="whitespace-pre-wrap break-words">
          {l.kind === "in" ? (
            <>
              <span className="text-emerald-400">aiman@os</span>
              <span className="text-slate-500">:~$ </span>
              {l.text}
            </>
          ) : (
            <span className="text-slate-300">{l.text}</span>
          )}
        </div>
      ))}
      <div className="flex">
        <span className="text-emerald-400">aiman@os</span>
        <span className="text-slate-500">:~$&nbsp;</span>
        <input
          ref={inputRef}
          autoFocus
          aria-label="Terminal input"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") submit();
            if (e.key === "ArrowUp" && history.length) {
              const next = Math.min(cursor + 1, history.length - 1);
              setCursor(next);
              setInput(history[next]);
              e.preventDefault();
            }
            if (e.key === "ArrowDown") {
              const next = cursor - 1;
              setCursor(Math.max(next, -1));
              setInput(next >= 0 ? history[next] : "");
              e.preventDefault();
            }
          }}
          className="min-w-0 flex-1 bg-transparent text-slate-100 caret-emerald-400 outline-none"
          spellCheck={false}
          autoCapitalize="off"
          autoComplete="off"
        />
      </div>
      <div ref={endRef} />
    </div>
  );
}

/* ───────────────────────── bits ───────────────────────── */

function Chips({ items }: { items: string[] }) {
  return (
    <div className="mt-2 flex flex-wrap gap-1.5">
      {items.map((s) => (
        <span key={s} className="chip">
          {s}
        </span>
      ))}
    </div>
  );
}
