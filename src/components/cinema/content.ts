import { education, experience, films, highlights, profile, projects, showcase, type Pipeline, type PipelineAgent } from "@/content/portfolio";
import { sampleSites } from "@/content/websites";

/**
 * The home page's words and pictures, taken from src/content and put in the shapes the page needs. Nothing is
 * written here: to change what the page says, change src/content.
 */

export type Work = {
  slug: string;
  name: string;
  /** One short line: what it is. */
  line: string;
  /** One or two sentences, where a design has room for them. */
  more: string;
  year: string;
  kind: string;
  /** A wide screenshot, where the project has one. */
  image: { src: string; alt: string } | null;
  logo?: string;
  url?: string;
  /** The address as people say it: zahab.tech. */
  domain?: string;
  /** The project's own colour, light and dark. */
  light: string;
  dark: string;
  facts: { value: string; label: string }[];
  stack: string[];
};

// The lead first, then the projects the live page shows as cards, then every other one in the order it is written.
const first = [showcase.lead, ...showcase.cards];
const rank = (slug: string) => (first.includes(slug) ? first.indexOf(slug) : first.length);

export const works: Work[] = [...projects]
  .sort((a, b) => rank(a.slug) - rank(b.slug))
  .map((p) => ({
    slug: p.slug,
    name: p.name,
    line: p.tagline,
    more: p.summary ?? p.description[0],
    year: p.year,
    kind: p.category,
    image: p.cover ?? (p.screenshots?.[0] ? { src: p.screenshots[0].src, alt: p.screenshots[0].alt } : null),
    logo: p.logo,
    url: p.url,
    domain: p.url ? new URL(p.url).hostname.replace(/^www\./, "") : undefined,
    light: p.colors[0],
    dark: p.colors[1],
    facts: p.facts ?? [],
    stack: p.stack,
  }));

/** The agent team: the one project that has no screenshot, because it has no screen. Its picture is the team itself. */
export const AGENTS = "openclaw-agents";
const pipeline: Pipeline | undefined = projects.find((p) => p.slug === AGENTS)?.pipeline;
export const agents: PipelineAgent[] = pipeline?.stages.flatMap((stage) => stage.agents ?? []) ?? [];
export const agentStages = pipeline?.stages ?? [];

/** The projects that can be shown as a picture: every one with a screenshot, and the agent team. */
export const shown = works.filter((w) => w.image || w.slug === AGENTS);
/** The ones that cannot: named in words only. */
export const unshown = works.filter((w) => !shown.includes(w));

export const sites = sampleSites;

export const filmList = films.items.map((f) => ({
  title: f.title,
  account: f.account,
  views: f.views,
  poster: `/films/${f.preview}.webp`,
  clip: `/films/${f.preview}.mp4`,
  href: "youtube" in f.source ? `https://www.youtube.com/watch?v=${f.source.youtube}` : f.source.file,
}));
export const filmsTitle = films.title;
export const filmsIntro = films.intro;

export const person = {
  name: profile.name,
  photo: profile.photo,
  headline: `${showcase.headlineStart} ${showcase.claims[0].ending}`,
  headlineStart: showcase.headlineStart,
  endings: showcase.claims.map((c) => c.ending),
  intro: showcase.intro,
  credentials: showcase.credentials,
  contactTitle: showcase.contactTitle,
  contactNote: showcase.contactNote,
};

/** The first message of a WhatsApp chat started from these pages: the same one the live page sends. */
export const hello = "Hi, I saw your portfolio.";

/** The numbers the live page runs along its ticker. */
export const figures = highlights.filter((h) => /\d/.test(h.stat));
/** Four of them for where there is room for four: what was built, what it moved, who it reached, and for how long. */
export const topFigures = ["products built", "swapped", "community members", "crypto"].flatMap((word) => highlights.filter((h) => h.label.includes(word)).slice(0, 1));

/** Roles, newest first, then the degree: what the live page lists under Experience. */
export const roles = [
  ...experience.slice(0, 5).map((r) => ({ title: r.title, org: r.org, period: r.period })),
  { title: education[0].title, org: "Universiti Teknologi Malaysia", period: education[0].period },
];
