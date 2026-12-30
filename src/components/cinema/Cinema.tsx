import { Instrument_Serif } from "next/font/google";
import Link from "next/link";
import { EmailLink, WhatsAppLink } from "@/components/Contact";
import { AgentBoard } from "@/components/cinema/AgentBoard";
import { Chapters, type Chapter } from "@/components/cinema/Chapters";
import { Demos, type DemoItem } from "@/components/cinema/Demos";
import type { FeatureWork } from "@/components/cinema/Feature";
import { SceneSelect } from "@/components/cinema/SceneSelect";
import { Screening, type FilmItem } from "@/components/cinema/Screening";
import { Stage, type Screen, type Turn } from "@/components/cinema/Stage";
import { filmsIntro, filmsTitle, hello, person, roles, shown, sites, topFigures, unshown } from "@/components/cinema/content";
import { SocialIcon } from "@/components/SocialIcon";
import { reelFile } from "@/components/websites/reel";
import { email, films, profile, projects, showcase, socials } from "@/content/portfolio";
import { websitesTeaser } from "@/content/websites";

const serif = Instrument_Serif({ weight: "400", style: ["normal", "italic"], subsets: ["latin"], variable: "--cn-serif" });

const chapters: Chapter[] = [
  { href: "#reel", label: "Work", part: "work" },
  { href: "#live", label: "Live demos", part: "live" },
  { href: "#websites", label: "Websites", part: "websites" },
  { href: "#films", label: "Films", part: "films" },
  { href: "#offer", label: "Services", part: "offer" },
  { href: "#credits", label: "Experience", part: "credits" },
];

/**
 * The home page: a dark room, a ring of screens that the headline and the scroll both turn, and words set like a
 * film's titles. All of its words and pictures come from src/content; its looks are in src/app/cinema.css.
 */
export function Cinema() {
  // What each project's closer look holds: its screenshots, its numbers, who did what, and whether the real app can run in the page.
  const features: FeatureWork[] = shown.map((work) => {
    const project = projects.find((p) => p.slug === work.slug);
    const stills = [...(project?.cover ? [project.cover] : []), ...(project?.screenshots ?? [])].filter((shot, i, all) => all.findIndex((s) => s.src === shot.src) === i);
    return {
      slug: work.slug,
      name: work.name,
      line: work.line,
      role: project?.role ?? "",
      year: work.year,
      glow: work.dark,
      facts: work.facts,
      figures: work.facts.length > 0 ? work.facts : (project?.pipeline?.stats ?? []),
      stack: work.stack,
      url: work.url,
      domain: work.domain,
      runsHere: Boolean(work.url && project?.embeddable),
      note: project?.note,
      link: project?.link,
      stills,
    };
  });

  // The headline's claims, in the live page's words. Two of them are proved by screens the ring does not stop at: a sample website and the films.
  const claimed = showcase.claims.flatMap((c) => ("site" in c.proof ? [c.proof.site] : []));
  const trio = showcase.claims.flatMap((c) => ("films" in c.proof ? c.proof.films : [])).slice(0, 3);
  // The claimed sample goes last of the nine, so that it and the films sit just before the first project: a short turn back from it.
  const ringSites = [...sites.filter((s) => !claimed.includes(s.slug)), ...sites.filter((s) => claimed.includes(s.slug))];

  // The ring: every project that can be shown, then the nine sample websites, then the films. Only the projects are stopped at.
  //
  // Every picture on it is fetched with the page, never left to load "when seen". A browser cannot reliably tell that
  // a screen on a ring turned in space has come into view: Safari never fetched the ones on the far side, and they
  // arrived at the front as empty black screens. The pictures that start away from the front only give way to
  // everything else the page needs first.
  const screens: Screen[] = [
    ...shown.map((work, i) => ({
      key: work.slug,
      name: work.name,
      glow: work.dark,
      work: features[i],
      media: work.image ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={work.image.src} alt="" width={1280} height={800} fetchPriority={i < 3 ? "auto" : "low"} decoding="async" draggable={false} />
      ) : (
        <AgentBoard />
      ),
    })),
    ...ringSites.map((site, i) => ({
      key: `site-${site.slug}`,
      name: site.name,
      glow: "#8d8778",
      leads: "websites",
      media: (
        <>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={`/websites/shots/${site.slug}-thumb.webp`} alt="" width={800} height={500} fetchPriority={i > ringSites.length - 4 ? "auto" : "low"} decoding="async" draggable={false} />
          {/* The claimed one plays its reel while the headline has it at the front. */}
          {claimed.includes(site.slug) && <video data-src={reelFile(site.slug, true)} muted loop playsInline preload="none" tabIndex={-1} disablePictureInPicture disableRemotePlayback />}
        </>
      ),
    })),
    ...(trio.length === 3
      ? [
          {
            key: "films",
            name: "AI films",
            glow: "#b98a1e",
            leads: "films",
            media: (
              <div className="cn-trio">
                {trio.map((name) => (
                  <span key={name}>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={`/films/${name}.webp`} alt="" width={432} height={768} decoding="async" draggable={false} />
                    <video data-src={`/films/${name}.mp4`} muted loop playsInline preload="none" tabIndex={-1} disablePictureInPicture disableRemotePlayback />
                  </span>
                ))}
              </div>
            ),
          },
        ]
      : []),
  ];

  const at = (key: string) => Math.max(0, screens.findIndex((s) => s.key === key));
  const turns: Turn[] = showcase.claims.map((c) => ({
    ending: c.ending,
    screen: "project" in c.proof ? at(c.proof.project) : "site" in c.proof ? at(`site-${c.proof.site}`) : "films" in c.proof ? at("films") : 0,
    // A colour of the claim's own, where it has one. The claim about the person has no screen of its own, so the light
    // is the colour of the screen it rests on.
    glow: !("photo" in c.proof) && c.glow.startsWith("#") ? c.glow : null,
  }));

  // The apps to try, in the order the content gives them. A sample is not a project: it brings its own words, and always opens in its own page.
  const demos: DemoItem[] = showcase.demos.flatMap((entry) => {
    if (typeof entry !== "string") return { ...entry, host: new URL(entry.url).hostname, runsHere: false };
    const p = projects.find((project) => project.slug === entry);
    return p?.url ? { slug: p.slug, name: p.name, tagline: p.tagline, url: p.url, host: new URL(p.url).hostname.replace(/^www\./, ""), runsHere: Boolean(p.embeddable), cover: p.cover } : [];
  });

  const reel: FilmItem[] = films.items.map((f) => ({
    title: f.title,
    account: f.account,
    views: f.views,
    clip: `/films/${f.preview}.mp4`,
    poster: `/films/${f.preview}.webp`,
    ...("youtube" in f.source ? { youtube: f.source.youtube } : { file: f.source.file }),
  }));

  return (
    <div id="top" className={`cn-page ${serif.variable}`}>
      <Chapters name={person.name} chapters={chapters}>
        <WhatsAppLink message={hello} className="cn-btn cn-btn-solid">
          WhatsApp me
        </WhatsAppLink>
        <EmailLink className="cn-btn">Email me</EmailLink>
      </Chapters>

      <main>
        <Stage
          featured={shown.length}
          screens={screens}
          start={person.headlineStart}
          turns={turns}
          lede={
            <>
              <p className="cn-intro">{person.intro}</p>
              <div className="cn-actions">
                <a className="cn-btn cn-btn-solid" href="#reel">
                  See the work
                </a>
                <WhatsAppLink message={hello} className="cn-btn">
                  WhatsApp me
                </WhatsAppLink>
              </div>
              <ul className="cn-creds">
                {person.credentials.map((c) => (
                  <li key={c.org}>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={c.logo} alt="" width={28} height={28} />
                    <span>
                      <b>{c.org}</b> {c.role}
                    </span>
                  </li>
                ))}
              </ul>
            </>
          }
        />

        {demos.length > 0 && (
          <section id="live" className="cn-sec" aria-labelledby="cn-live-title">
            <header className="cn-head">
              <h2 id="cn-live-title">Don&apos;t take my word for it</h2>
              <p>{showcase.demosIntro}</p>
            </header>
            <Demos demos={demos} />
          </section>
        )}

        <section id="websites" className="cn-sec" aria-labelledby="cn-sites-title">
          <header className="cn-head">
            <h2 id="cn-sites-title">{websitesTeaser.title}</h2>
            <p>{websitesTeaser.intro}</p>
          </header>
          <SceneSelect sites={sites} />
          <p className="cn-after">
            <Link className="cn-btn" href="/websites">
              {websitesTeaser.cta}
            </Link>
          </p>
        </section>

        <section id="films" className="cn-sec" aria-labelledby="cn-films-title">
          <header className="cn-head">
            <h2 id="cn-films-title">{filmsTitle}</h2>
            <p className="cn-tally">
              Over <b>{films.total}</b> views
            </p>
            <p>{filmsIntro}</p>
          </header>
          <Screening films={reel} />
          <ul className="cn-accounts">
            {films.accounts.map((account) => (
              <li key={account.name}>
                <p>
                  <b>{account.name}</b>
                  <span>{account.about}</span>
                </p>
                <ul>
                  {account.links.map((link) => (
                    <li key={link.label}>
                      <a href={link.href} aria-label={`${account.name} on ${link.label}`} target="_blank" rel="noreferrer">
                        <SocialIcon name={link.label} />
                      </a>
                    </li>
                  ))}
                </ul>
              </li>
            ))}
          </ul>
        </section>

        <section id="offer" className="cn-sec" aria-labelledby="cn-offer-title">
          <span id="capabilities" />
          <header className="cn-head">
            <h2 id="cn-offer-title">What I can do for you</h2>
          </header>
          {/* Set as a film's credits: the part on the left, what it covers on the right. */}
          <dl className="cn-offer">
            {showcase.capabilities.map((c) => (
              <div key={c.title}>
                <dt>{c.title}</dt>
                <dd>
                  {c.detail}
                  <span>{c.tools.join(", ")}</span>
                </dd>
              </div>
            ))}
          </dl>
        </section>

        <section id="credits" className="cn-sec cn-credits" aria-labelledby="cn-credits-title">
          {/* Links made to the page before this one still land in the right part. */}
          <span id="experience" />
          <h2 id="cn-credits-title" className="cn-sr">
            Experience
          </h2>
          <ul className="cn-figures">
            {topFigures.map((figure) => (
              <li key={figure.label}>
                <b>{figure.stat}</b>
                <span>{figure.label}</span>
              </li>
            ))}
          </ul>
          <dl className="cn-roll">
            {roles.map((role) => (
              <div key={`${role.title} ${role.org}`}>
                <dt>{role.title}</dt>
                <dd>
                  <b>{role.org}</b>
                  <span>{role.period}</span>
                </dd>
              </div>
            ))}
          </dl>
          {unshown.length > 0 && <p className="cn-also">Also built: {unshown.map((w) => `${w.name} (${w.line.charAt(0).toLowerCase()}${w.line.slice(1)})`).join(", ")}.</p>}
        </section>

        <section id="contact" className="cn-sec cn-contact" aria-labelledby="cn-contact-title">
          <h2 id="cn-contact-title">{person.contactTitle}</h2>
          <p>{person.contactNote}</p>
          <div className="cn-actions">
            <WhatsAppLink message={hello} className="cn-btn cn-btn-solid">
              WhatsApp me
            </WhatsAppLink>
            <EmailLink className="cn-btn">{email}</EmailLink>
          </div>
          <ul className="cn-socials">
            {socials
              .filter((s) => s.label !== "WhatsApp" && s.label !== "Email")
              .map((s) => (
                <li key={s.label}>
                  <a href={s.href} aria-label={`${s.label}: ${s.handle}`} target="_blank" rel="noreferrer">
                    <SocialIcon name={s.label} />
                  </a>
                </li>
              ))}
          </ul>
        </section>
      </main>

      <footer className="cn-foot">
        <span>
          {profile.name}, {profile.location}
        </span>
        <Link href="/desktop">Try the desktop version of this site</Link>
      </footer>
    </div>
  );
}
