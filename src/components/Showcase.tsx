import Link from "next/link";
import { education, email, experience, profile, projects, showcase, socials, type Project, type TimelineItem } from "@/content/portfolio";

/**
 * The home page: one scrolling page that shows the work, the experience and what's on offer.
 * All of its text comes from src/content/portfolio.ts.
 */
export function Showcase() {
  const lead = projects.find((p) => p.slug === showcase.lead);
  const cards = showcase.cards.flatMap((slug) => projects.find((p) => p.slug === slug) ?? []);
  const shown = new Set([showcase.lead, ...showcase.cards]);
  const more = projects.filter((p) => !shown.has(p.slug));
  const contactLinks = socials.filter((s) => s.label !== "Email");

  return (
    <div className="showcase">
      <a className="skip-link" href="#work">
        Skip to my work
      </a>
      <div className="mx-auto max-w-[1240px] px-5 pb-10 pt-5 sm:px-8">
        <header className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2 text-[17px] font-semibold">
          <span className="font-display text-[22px] font-extrabold">{profile.name}</span>
          <nav aria-label="Sections" className="flex flex-wrap items-center gap-x-7 gap-y-1">
            <a className="py-3 hover:underline" href="#work">Work</a>
            <a className="py-3 hover:underline" href="#experience">Experience</a>
            <a className="py-3 hover:underline" href="#capabilities">What I do</a>
            <a className="rounded-full bg-[#0e1320] px-5 py-3 text-white hover:bg-[#2340e8]" href="#contact">
              Get in touch
            </a>
          </nav>
        </header>

        <main>
          <section className="mt-10 flex flex-wrap items-end gap-x-14 gap-y-10 sm:mt-14">
            <div className="min-w-0 flex-[999_1_560px]">
              <h1 className="font-display text-[clamp(44px,8.4vw,108px)] font-extrabold leading-[0.94] tracking-[-0.03em]">
                {showcase.headline}
              </h1>
              <p className="mt-7 max-w-[620px] text-[clamp(19px,1.9vw,23px)] leading-normal">{showcase.intro}</p>
              <div className="mt-8 flex flex-wrap gap-3.5 text-lg font-semibold">
                <a className="rounded-full bg-[#2340e8] px-7 py-4 text-white hover:bg-[#1428a0]" href="#work">
                  See my work
                </a>
                <a className="rounded-full px-7 py-4 shadow-[inset_0_0_0_2px_#0e1320] hover:bg-white" href={`mailto:${email}`}>
                  Email me
                </a>
              </div>
            </div>
            {profile.photo && (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={profile.photo}
                alt={profile.name}
                width={640}
                height={640}
                className="aspect-[4/5] w-full max-w-[340px] flex-[1_1_260px] rounded-3xl object-cover"
              />
            )}
          </section>

          <ul className="mt-14 grid grid-cols-[repeat(auto-fit,minmax(230px,1fr))] gap-x-8 text-[17px] leading-snug">
            {showcase.proof.map((item) => (
              <li key={item.title} className="border-t-[3px] border-[#0e1320] pb-5 pt-4">
                <strong className="font-display block text-[26px] font-bold">{item.title}</strong>
                {item.detail}
              </li>
            ))}
          </ul>

          <section id="work" aria-labelledby="work-title" className="mt-20">
            <h2 id="work-title" className="showcase-h2 font-display">
              Selected work
            </h2>

            {lead && (
              <article className="mt-7 flex flex-wrap items-center gap-x-12 gap-y-9 rounded-[28px] bg-[#2340e8] p-6 text-white sm:p-10">
                <div className="min-w-0 flex-[999_1_420px]">
                  <p className="text-[17px] font-semibold">
                    {lead.category}, {lead.year}. {lead.role}
                  </p>
                  <h3 className="font-display mt-2.5 text-[clamp(48px,6vw,72px)] font-extrabold leading-none">{lead.name}</h3>
                  <p className="mt-3.5 max-w-[560px] text-[clamp(18px,1.7vw,21px)] leading-normal">
                    {lead.summary ?? lead.description[0]}
                  </p>
                  {lead.facts && (
                    <dl className="mt-5 grid grid-cols-[repeat(auto-fit,minmax(150px,1fr))] gap-x-6 text-[17px] leading-snug">
                      {lead.facts.map((fact) => (
                        <div key={fact.label} className="flex flex-col-reverse justify-end border-t-2 border-white py-3">
                          <dt>{fact.label}</dt>
                          <dd className="text-2xl font-bold">{fact.value}</dd>
                        </div>
                      ))}
                    </dl>
                  )}
                  <p className="mt-4 text-base">{lead.stack.join(", ")}</p>
                  <ProjectLink project={lead} className="mt-5 inline-block rounded-full bg-white px-6 py-3.5 text-lg font-semibold text-[#0e1320] hover:bg-[#e4e8fb]" lead />
                </div>
                <div className="min-w-0 flex-[1_1_360px] overflow-hidden rounded-2xl bg-[#1428a0]">
                  <Cover project={lead} />
                </div>
              </article>
            )}

            <div className="mt-7 grid grid-cols-[repeat(auto-fit,minmax(min(100%,320px),1fr))] gap-7">
              {cards.map((p) => (
                <article key={p.slug} className="flex flex-col gap-3.5 rounded-3xl bg-white p-6">
                  <div className="overflow-hidden rounded-[14px] bg-[#e4e8fb]">
                    <Cover project={p} />
                  </div>
                  <p className="text-base font-semibold text-[#4a5166]">
                    {p.category}, {p.year}. {p.role}
                  </p>
                  <h3 className="font-display text-[34px] font-bold leading-[1.05]">{p.name}</h3>
                  <p className="text-lg leading-normal">{p.summary ?? p.description[0]}</p>
                  <p className="text-[15px] text-[#4a5166]">{p.stack.join(", ")}</p>
                  <ProjectLink project={p} className="mt-auto py-2.5 text-[17px] font-semibold text-[#2340e8] underline underline-offset-4 hover:text-[#1428a0]" />
                </article>
              ))}
            </div>

            {more.length > 0 && (
              <>
                <h3 className="font-display mt-12 text-[30px] font-bold">More I have built</h3>
                <ul className="mt-3 grid grid-cols-[repeat(auto-fit,minmax(260px,1fr))] gap-x-8 text-[17px] leading-snug">
                  {more.map((p) => (
                    <li key={p.slug} className="border-t-2 border-[#0e1320] pb-5 pt-3.5">
                      <strong className="block text-xl">
                        {p.url ? (
                          <a className="underline-offset-4 hover:underline" href={p.url}>
                            {p.name}
                          </a>
                        ) : (
                          p.name
                        )}
                      </strong>
                      {p.tagline}
                    </li>
                  ))}
                </ul>
              </>
            )}
          </section>

          <section id="experience" aria-labelledby="experience-title" className="mt-20">
            <h2 id="experience-title" className="showcase-h2 font-display">
              Experience
            </h2>
            <ul className="mt-5 border-b-2 border-[#0e1320]">
              {experience.map((item, i) => (
                <TimelineRow key={`${item.title}-${item.org}`} item={item} first={i === 0} />
              ))}
            </ul>
            <h3 className="font-display mt-10 text-[30px] font-bold">Education</h3>
            <ul className="mt-3 border-b-2 border-[#0e1320]">
              {education.map((item, i) => (
                <TimelineRow key={`${item.title}-${item.org}`} item={item} first={i === 0} />
              ))}
            </ul>
          </section>

          <section id="capabilities" aria-labelledby="capabilities-title" className="mt-20">
            <h2 id="capabilities-title" className="showcase-h2 font-display">
              What I can do for you
            </h2>
            <ul className="mt-5 grid grid-cols-[repeat(auto-fit,minmax(min(100%,270px),1fr))] gap-5">
              {showcase.capabilities.map((c) => (
                <li key={c.title} className="rounded-[20px] bg-white p-6">
                  <h3 className="font-display text-[26px] font-bold leading-[1.1]">{c.title}</h3>
                  <p className="mt-2.5 text-[17px] leading-normal">{c.detail}</p>
                  <p className="mt-3 text-[15px] text-[#4a5166]">{c.tools.join(", ")}</p>
                </li>
              ))}
            </ul>
          </section>

          <section
            id="contact"
            aria-labelledby="contact-title"
            className="mt-20 flex flex-wrap items-end justify-between gap-x-12 gap-y-7 rounded-[28px] bg-[#0e1320] px-6 py-10 text-white sm:px-11 sm:py-14"
          >
            <div className="min-w-0 flex-[999_1_460px]">
              <h2 id="contact-title" className="font-display text-[clamp(44px,6.4vw,80px)] font-extrabold leading-[0.96] tracking-[-0.025em]">
                {showcase.contactTitle}
              </h2>
              <p className="mt-4 max-w-[520px] text-[clamp(18px,1.7vw,21px)] leading-normal">{showcase.contactNote}</p>
            </div>
            <div className="flex flex-[1_1_260px] flex-col text-[19px] font-semibold">
              <a className="mb-2.5 rounded-full bg-[#2340e8] px-6 py-4 text-center hover:bg-[#3d57f0]" href={`mailto:${email}`}>
                Email me
              </a>
              {contactLinks.map((s) => (
                <a key={s.label} className="py-2.5 underline-offset-4 hover:underline" href={s.href} rel="me noreferrer">
                  {s.label}
                </a>
              ))}
            </div>
          </section>
        </main>

        <footer className="mt-8 flex flex-wrap items-center justify-between gap-x-6 gap-y-1 text-base text-[#4a5166]">
          <span>
            {profile.name}, {profile.location}
          </span>
          <Link className="py-3 font-semibold text-[#0e1320] underline underline-offset-4 hover:text-[#2340e8]" href="/desktop">
            Try the desktop version of this site
          </Link>
        </footer>
      </div>
    </div>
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
      <ul aria-label="The agent team" className="grid aspect-[16/10] grid-cols-4 content-center gap-2 p-4 text-center text-[13px] leading-tight text-[#0e1320]">
        {agents.map((agent) => (
          <li key={agent.name} className="rounded-xl px-1 py-3" style={{ background: agent.color }}>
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
  return null;
}

function TimelineRow({ item, first }: { item: TimelineItem; first: boolean }) {
  const summary = item.points?.[0] ?? item.detail;
  return (
    <li className={`flex flex-wrap gap-x-8 gap-y-1 border-[#0e1320] py-[18px] ${first ? "border-t-2" : "border-t"}`}>
      <p className="flex-[0_0_170px] text-[17px] font-semibold text-[#4a5166]">{item.period}</p>
      <h3 className="font-display flex-[1_1_260px] text-2xl font-bold leading-tight">
        {item.title}, {item.org}
      </h3>
      {summary && <p className="flex-[2_1_380px] text-lg leading-normal">{summary}</p>}
    </li>
  );
}
