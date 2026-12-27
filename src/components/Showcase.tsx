import Link from "next/link";
import {
  education,
  email,
  experience,
  films,
  highlights,
  profile,
  projects,
  showcase,
  socials,
  whatsappLink,
  type Claim,
  type Project,
  type TimelineItem,
} from "@/content/portfolio";
import { EmailLink, WhatsAppLink } from "@/components/Contact";
import { ClaimsStage, Deck, Roll, type Card } from "@/components/home/Claims";
import { CountUp } from "@/components/home/CountUp";
import { TopNav } from "@/components/home/TopNav";
import { reelFile, wideShot } from "@/components/websites/reel";
import { ScreenshotGallery } from "@/components/ScreenshotGallery";
import { SocialIcon } from "@/components/SocialIcon";
import { Films } from "@/components/Films";
import { LiveDemos, Spotlight } from "@/components/ShowcaseLive";
import { SiteBar } from "@/components/SiteBar";
import { SiteWall } from "@/components/SiteWall";
import { websitesTeaser } from "@/content/websites";

/**
 * The home page: one scrolling page that shows the work, the experience and what's on offer.
 * All of its text comes from src/content/portfolio.ts.
 */
export function Showcase() {
  const lead = projects.find((p) => p.slug === showcase.lead);
  const cards = showcase.cards.flatMap((slug) => projects.find((p) => p.slug === slug) ?? []);
  const shown = new Set([showcase.lead, ...showcase.cards]);
  const more = projects.filter((p) => !shown.has(p.slug));
  const demos = showcase.demos.flatMap((entry) => {
    // A sample is not a project: it brings its own words, and always opens in its own page.
    if (typeof entry !== "string") return { ...entry, runsHere: false };
    const p = projects.find((project) => project.slug === entry);
    return p?.url ? { slug: p.slug, name: p.name, tagline: p.tagline, url: p.url, runsHere: Boolean(p.embeddable), cover: p.cover } : [];
  });
  // Email and WhatsApp have buttons of their own above the grid, which is six tiles so that none is left on its own.
  const contactLinks = socials.filter((s) => s.label !== "Email" && s.label !== "WhatsApp");
  const hello = "Hi, I saw your portfolio.";
  const hasWhatsApp = whatsappLink(hello) !== null;
  const proofCards: Card[] = showcase.claims.map((claim, i) => ({ href: claim.href, name: claim.name, fact: claim.fact, glow: claim.glow, media: <Proof claim={claim} first={i === 0} /> }));
  // The same sections in the row of links on a wide window and in the menu on a narrow one.
  const sections = [
    { href: "#work", label: "Work" },
    ...(demos.length > 0 ? [{ href: "#live", label: "Live demos" }] : []),
    { href: "#websites", label: "Websites" },
    { href: "#films", label: "AI films" },
    { href: "#experience", label: "Experience" },
  ];

  return (
    <div className="showcase">
      <a className="skip-link" href="#work">
        Skip to my work
      </a>

      {/* A narrow window gets the bar and its menu; a wide one gets the row of links below. Only one of the two is ever shown. */}
      <SiteBar name={profile.name} sections={sections} hello={hello} />
      <TopNav name={profile.name} sections={sections} />

      <Spotlight>
        {/* Both bars lie over the top of this section, so the glow runs under them. The padding is their height. */}
        <div className="mx-auto max-w-[1240px] px-5 pt-[60px] sm:px-8 min-[960px]:pt-[72px]">
          {/* The headline's last line and the deck of cards move together: each claim comes up with its proof. */}
          <ClaimsStage count={showcase.claims.length}>
            <section className="hero pb-12 pt-8 sm:pb-14 sm:pt-12 min-[960px]:pt-20">
              <h1 className="hero-h1 font-display font-extrabold leading-[0.98] tracking-[-0.035em]">
                {/* Where the opening words need two lines, the lines come out even instead of leaving one word behind. */}
                <span className="hero-lead block text-balance">{showcase.headlineStart}</span>
                <span className="sr-only"> {showcase.claims[0].ending}</span>
                <Roll endings={showcase.claims.map((claim) => claim.ending)} />
              </h1>

              {/* On a narrow screen the deck comes straight under the headline it proves. On a wide one it stands beside the words. */}
              <div className="hero-cols mt-7 sm:mt-10">
                <div className="hero-words min-w-0">
                  <p className="max-w-[600px] text-[clamp(19px,1.9vw,23px)] leading-normal text-[#dfe3f5]">{showcase.intro}</p>
                  {/* On a phone the two buttons share the row evenly; with more room each is as wide as its words. */}
                  <div className="mt-8 grid grid-cols-2 gap-3 text-center text-lg font-semibold whitespace-nowrap min-[480px]:flex min-[480px]:flex-wrap min-[480px]:gap-3.5">
                    <a className="press rounded-full bg-[#3d5bff] px-3 py-4 text-white hover:bg-[#5a74ff] min-[480px]:px-7" href="#work">
                      See my work
                    </a>
                    <EmailLink className="press rounded-full px-3 py-4 shadow-[inset_0_0_0_2px_white] hover:bg-white hover:text-[#080b16] min-[480px]:px-7">Email me</EmailLink>
                  </div>
                  <ul className="mt-9 flex flex-wrap gap-x-9 gap-y-4 text-[17px] leading-tight">
                    {showcase.credentials.map((c) => (
                      <li key={c.org} className="flex items-center gap-3">
                        <Logo src={c.logo} className="size-10" />
                        <span>
                          <strong className="block font-semibold">{c.org}</strong>
                          <span className="text-[#c9cfe6]">{c.role}</span>
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>
                <Deck cards={proofCards} />
              </div>
            </section>
          </ClaimsStage>
        </div>

        <div className="ticker border-y border-white/15 py-4">
          <ul className="ticker-track">
            {highlights.map((h) => (
              <li key={h.label}>
                <strong>{h.stat}</strong> {h.label}
              </li>
            ))}
            {highlights.map((h) => (
              <li key={`again-${h.label}`} aria-hidden="true">
                <strong>{h.stat}</strong> {h.label}
              </li>
            ))}
          </ul>
        </div>
      </Spotlight>

      <div className="mx-auto max-w-[1240px] px-5 pb-10 sm:px-8">
        <main>
          <section id="work" aria-labelledby="work-title" className="pt-20">
            <h2 id="work-title" className="showcase-h2 font-display">
              Selected work
            </h2>

            {lead && (
              <article id={`work-${lead.slug}`} className="lead mt-7 flex flex-wrap items-center gap-x-12 gap-y-7 rounded-[28px] bg-[#2340e8] p-5 sm:gap-y-9 sm:p-10">
                <div className="min-w-0 flex-[999_1_420px]">
                  <p className="text-[17px] font-semibold">
                    {lead.category}, {lead.year}. {lead.role}
                  </p>
                  <h3 className="font-display mt-2.5 flex items-center gap-[0.18em] text-[clamp(56px,8vw,112px)] font-extrabold leading-[0.9] tracking-[-0.03em]">
                    {lead.logo && (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={lead.logo} alt="" width={512} height={512} className="size-[0.82em] rounded-[22%] object-cover" />
                    )}
                    {lead.name}
                  </h3>
                  <p className="mt-4 max-w-[560px] text-[clamp(18px,1.7vw,21px)] leading-normal">{lead.summary ?? lead.description[0]}</p>
                  {lead.facts && (
                    <dl className="mt-5 grid grid-cols-[repeat(auto-fit,minmax(150px,1fr))] gap-x-6 text-[17px] leading-snug">
                      {lead.facts.map((fact) => (
                        <div key={fact.label} className="flex flex-col-reverse justify-end border-t-2 border-white py-3">
                          <dt>{fact.label}</dt>
                          <dd className="text-2xl font-bold whitespace-nowrap text-[#ffc53d]">
                            <CountUp value={fact.value} />
                          </dd>
                        </div>
                      ))}
                    </dl>
                  )}
                  <p className="mt-4 text-base">{lead.stack.join(", ")}</p>
                  <ProjectLink project={lead} className="press mt-5 inline-block rounded-full bg-white px-6 py-3.5 text-lg font-semibold text-[#080b16] hover:bg-[#ffc53d]" lead />
                </div>
                <div className="lead-shot min-w-0 flex-[1_1_420px] overflow-hidden rounded-2xl max-sm:order-first">
                  <Cover project={lead} />
                </div>
              </article>
            )}

            <div className="mt-7 grid gap-7 md:grid-cols-2">
              {cards.map((p) => (
                <article key={p.slug} id={`work-${p.slug}`} className="work-card flex flex-col gap-3.5 rounded-3xl p-5 sm:p-6">
                  {p.screenshots && p.screenshots.length > 1 ? (
                    <ScreenshotGallery name={p.name} shots={p.screenshots} />
                  ) : (
                    <div className="overflow-hidden rounded-[14px] bg-[#e4e8fb]">
                      <Cover project={p} />
                    </div>
                  )}
                  <p className="text-base font-semibold text-[#a9b1cf]">
                    {p.category}, {p.year}. {p.role}
                  </p>
                  <h3 className="font-display text-[34px] font-bold leading-[1.05]">{p.name}</h3>
                  <p className="text-lg leading-normal text-[#dfe3f5]">{p.summary ?? p.description[0]}</p>
                  <p className="text-[15px] text-[#a9b1cf]">{p.stack.join(", ")}</p>
                  <ProjectLink project={p} className="mt-auto py-2.5 text-[17px] font-semibold text-[#ffc53d] underline underline-offset-4 hover:text-white" />
                </article>
              ))}
            </div>

            {more.length > 0 && (
              <>
                <h3 className="font-display mt-12 text-[30px] font-bold">More I have built</h3>
                {/* Each with its first screen, or its logo where the app is not online. Two across on a narrow screen, so none is left alone in its row. */}
                <ul className="more-wall mt-4">
                  {more.map((p) => {
                    const tile = (
                      <>
                        <span className="more-shot">
                          <Cover project={p} />
                        </span>
                        <strong className="more-name font-display">{p.name}</strong>
                        <span className="more-line">{p.tagline}</span>
                      </>
                    );
                    return (
                      <li key={p.slug}>
                        {p.url ? (
                          <a className="more-tile" href={p.url}>
                            {tile}
                          </a>
                        ) : (
                          <div className="more-tile">{tile}</div>
                        )}
                      </li>
                    );
                  })}
                </ul>
              </>
            )}
          </section>

          {demos.length > 0 && (
            <section id="live" aria-labelledby="live-title" className="pt-20">
              <h2 id="live-title" className="showcase-h2 font-display">
                Don&apos;t take my word for it
              </h2>
              <p className="mb-6 mt-4 max-w-[620px] text-[clamp(18px,1.7vw,21px)] leading-normal text-[#dfe3f5]">
                {showcase.demosIntro}
              </p>
              <LiveDemos demos={demos} />
            </section>
          )}

          <section id="websites" aria-labelledby="websites-title" className="pt-20">
            <h2 id="websites-title" className="showcase-h2 font-display">
              {websitesTeaser.title}
            </h2>
            <p className="mt-4 max-w-[640px] text-[clamp(18px,1.7vw,21px)] leading-normal text-[#dfe3f5]">{websitesTeaser.intro}</p>
            {/* Nine sites, three rows of three at every width: each tile is that site's own first screen, and plays the site under a mouse. A phone gets the phone's screen. */}
            <SiteWall />
            <Link className="press mt-7 inline-block rounded-full bg-[#3d5bff] px-7 py-4 text-lg font-semibold text-white hover:bg-[#5a74ff]" href="/websites">
              {websitesTeaser.cta}
            </Link>
          </section>

          <section id="films" aria-labelledby="films-title" className="pt-20">
            <h2 id="films-title" className="showcase-h2 font-display">
              {films.title}
            </h2>
            <p className="mt-4 max-w-[640px] text-[clamp(18px,1.7vw,21px)] leading-normal text-[#dfe3f5]">{films.intro}</p>
            <Films />
          </section>

          <section id="experience" aria-labelledby="experience-title" className="pt-20">
            <h2 id="experience-title" className="showcase-h2 font-display">
              Experience
            </h2>
            <ul className="mt-5 border-b-2 border-white/30">
              {experience.map((item, i) => (
                <TimelineRow key={`${item.title}-${item.org}`} item={item} first={i === 0} />
              ))}
            </ul>
            <h3 className="font-display mt-10 text-[30px] font-bold">Education</h3>
            <ul className="mt-3 border-b-2 border-white/30">
              {education.map((item, i) => (
                <TimelineRow key={`${item.title}-${item.org}`} item={item} first={i === 0} />
              ))}
            </ul>
          </section>

          <section id="capabilities" aria-labelledby="capabilities-title" className="pt-20">
            <h2 id="capabilities-title" className="showcase-h2 font-display">
              What I can do for you
            </h2>
            <ul className="mt-5 grid grid-cols-[repeat(auto-fit,minmax(min(100%,270px),1fr))] gap-5">
              {showcase.capabilities.map((c) => (
                <li key={c.title} className="work-card rounded-[20px] p-6">
                  <h3 className="font-display text-[26px] font-bold leading-[1.1] text-[#ffc53d]">{c.title}</h3>
                  <p className="mt-2.5 text-[17px] leading-normal text-[#dfe3f5]">{c.detail}</p>
                  <p className="mt-3 text-[15px] text-[#a9b1cf]">{c.tools.join(", ")}</p>
                </li>
              ))}
            </ul>
          </section>

          <section
            id="contact"
            aria-labelledby="contact-title"
            className="mt-20 overflow-hidden rounded-[28px] bg-[#ffc53d] text-[#080b16]"
          >
            <div className="px-6 pb-12 pt-10 sm:px-11 sm:pb-16 sm:pt-14">
              <h2 id="contact-title" className="font-display text-[clamp(48px,9.4vw,136px)] font-extrabold leading-[0.9] tracking-[-0.04em]">
                {showcase.contactTitle}
              </h2>
              <div className="mt-8 flex flex-wrap items-center justify-between gap-x-12 gap-y-7 sm:mt-10">
                <p className="max-w-[460px] flex-[1_1_300px] text-[clamp(18px,1.7vw,21px)] font-medium leading-normal">{showcase.contactNote}</p>
                {/* WhatsApp first and solid, where there is a number for it; then the address is the quieter of the two. */}
                <div className="contact-ways flex max-w-full flex-wrap items-center gap-3 text-[clamp(17px,2.1vw,26px)] font-semibold leading-tight">
                  <WhatsAppLink message={hello} className="wa-dark rounded-full px-[1.3em] py-[0.85em]">
                    WhatsApp me
                  </WhatsAppLink>
                  <EmailLink className={`contact-mail max-w-full rounded-full px-[1.3em] py-[0.85em]${hasWhatsApp ? " contact-mail-quiet" : ""}`}>{email}</EmailLink>
                </div>
              </div>
            </div>
            <ul className="social-grid">
              {contactLinks.map((s) => (
                <li key={s.label}>
                  <a href={s.href} rel="me noreferrer">
                    <SocialIcon name={s.label} className="size-8" />
                    <span className="min-w-0">
                      <strong className="font-display block text-xl font-bold leading-tight">{s.label}</strong>
                      <span className="block truncate text-sm sm:text-[15px]">{s.handle}</span>
                    </span>
                  </a>
                </li>
              ))}
            </ul>
          </section>
        </main>

        <footer className="mt-8 flex flex-wrap items-center justify-between gap-x-6 gap-y-1 text-base text-[#a9b1cf]">
          <span>
            {profile.name}, {profile.location}
          </span>
          <Link className="py-3 font-semibold text-white underline underline-offset-4 hover:text-[#ffc53d]" href="/desktop">
            Try the desktop version of this site
          </Link>
        </footer>
      </div>
    </div>
  );
}

/**
 * What a card of the opening deck shows. Its link names it, so none of this is read out. A film waits with its address
 * in data-src, and shows its still until the deck starts it (see Deck in home/Claims.tsx).
 */
function Proof({ claim, first }: { claim: Claim; first: boolean }) {
  const { proof } = claim;
  if ("photo" in proof) {
    // The portrait on its own, filling the card.
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={profile.photo} alt="" width={640} height={640} fetchPriority={first ? "high" : undefined} draggable={false} className="deck-photo" />;
  }
  if ("project" in proof) {
    const project = projects.find((p) => p.slug === proof.project);
    if (project?.cover) {
      // eslint-disable-next-line @next/next/no-img-element
      return <img src={project.cover.src} alt="" width={1280} height={800} decoding="async" draggable={false} className="deck-screen" />;
    }
    const agents = project?.pipeline?.stages.flatMap((stage) => stage.agents ?? []) ?? [];
    return (
      <span className="deck-agents" aria-hidden="true">
        {agents.map((agent, i) => (
          <span key={agent.name} style={{ background: agent.color, animationDelay: `${i * 0.35}s` }}>
            <strong>{agent.name}</strong>
            {agent.role.replace(/^The /, "")}
          </span>
        ))}
      </span>
    );
  }
  if ("site" in proof) {
    return <video poster={wideShot(proof.site)} data-src={reelFile(proof.site, true)} muted loop playsInline preload="none" tabIndex={-1} disablePictureInPicture disableRemotePlayback aria-hidden="true" />;
  }
  return (
    <span className="deck-films" aria-hidden="true">
      {proof.films.map((name) => (
        <video key={name} poster={`/films/${name}.webp`} data-src={`/films/${name}.mp4`} muted loop playsInline preload="none" tabIndex={-1} disablePictureInPicture disableRemotePlayback />
      ))}
    </span>
  );
}

/** The picture at the top of a project: its screenshot, its agent team, its logo, or its name on its colours. */
function Cover({ project }: { project: Project }) {
  if (project.cover) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img src={project.cover.src} alt={project.cover.alt} width={1280} height={800} loading="lazy" className="block aspect-[16/10] w-full object-cover object-top" />
    );
  }
  const agents = project.pipeline?.stages.flatMap((stage) => stage.agents ?? []) ?? [];
  if (agents.length > 0) {
    return (
      <ul aria-label="The agent team" className="agents grid aspect-[16/10] grid-cols-4 content-center gap-2 bg-[#080b16] p-4 text-center text-[13px] leading-tight text-[#080b16]">
        {agents.map((agent, i) => (
          <li key={agent.name} className="rounded-xl px-1 py-3" style={{ background: agent.color, animationDelay: `${i * 0.35}s` }}>
            <strong className="block text-base">{agent.name}</strong>
            {agent.role.replace(/^The /, "")}
          </li>
        ))}
      </ul>
    );
  }
  if (project.logo) {
    return (
      <div className="grid aspect-[16/10] place-items-center">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={project.logo} alt={`${project.name} logo`} width={512} height={512} loading="lazy" className="size-[42%] max-w-[180px] rounded-[22%] object-cover shadow-[0_12px_32px_rgb(14_19_32/0.18)]" />
      </div>
    );
  }
  return (
    <div
      aria-hidden="true"
      className="font-display grid aspect-[16/10] place-items-center p-6 text-center text-3xl font-extrabold text-white"
      style={{ background: project.colors[1] }}
    >
      {project.name}
    </div>
  );
}

/** A small round logo on a dark chip, so light and dark marks both read. The name beside it is the label, so it has no alt text. */
function Logo({ src, className }: { src?: string; className: string }) {
  if (!src) return null;
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={src} alt="" width={64} height={64} className={`${className} shrink-0 rounded-full bg-[#080b16] object-cover p-[3px]`} />
  );
}

function ProjectLink({ project, className, lead }: { project: Project; className: string; lead?: boolean }) {
  if (project.url) {
    return (
      <a className={className} href={project.url}>
        {lead ? `Visit ${new URL(project.url).hostname}` : "Open the live app"}
      </a>
    );
  }
  if (project.link) {
    return (
      <a className={className} href={project.link.href}>
        {project.link.label}
      </a>
    );
  }
  // No public link: say why instead of leaving a gap.
  return project.note && !lead ? <p className="mt-auto py-2.5 text-[15px] text-[#a9b1cf]">{project.note}</p> : null;
}

function TimelineRow({ item, first }: { item: TimelineItem; first: boolean }) {
  const summary = item.points?.[0] ?? item.detail;
  return (
    <li className={`flex flex-wrap gap-x-8 gap-y-1 border-white/30 py-[18px] ${first ? "border-t-2" : "border-t"}`}>
      {/* On a phone the dates get the row to themselves, so they stay on one line. */}
      <p className="flex-[0_0_170px] text-[17px] font-semibold text-[#ffc53d] max-[480px]:flex-[0_0_100%]">{item.period}</p>
      <h3 className="font-display flex flex-[1_1_260px] items-start gap-3 text-2xl font-bold leading-tight max-sm:flex-row-reverse max-sm:justify-between">
        {/* Rows without a logo keep the same gap, so every title starts on the same line. */}
        {item.logo ? <Logo src={item.logo} className="size-9" /> : <span aria-hidden="true" className="size-9 shrink-0 max-sm:hidden" />}
        <span>
          {item.title}, {item.org}
        </span>
      </h3>
      {summary && <p className="flex-[2_1_380px] text-lg leading-normal text-[#dfe3f5]">{summary}</p>}
    </li>
  );
}
