import { education, experience, highlights, profile, projects, socials, stack, type TimelineItem } from "@/content/portfolio";
import { sampleSites, websitesTeaser } from "@/content/websites";

/**
 * The whole portfolio as plain, server-rendered HTML. It is the /plain page, and it also sits (visually
 * hidden) under the desktop on the home page, so search engines, link previews and screen readers get the
 * real content without running the desktop.
 */
export function PlainPortfolio() {
  const H2 = "h2";
  const H3 = "h3";
  return (
    <article className="plain">
      <header>
        <h1 className="font-display">{profile.name}</h1>
        <p className="plain-role">{profile.role}</p>
        <p className="plain-lead">{profile.tagline}</p>
        <ul className="plain-links">
          {socials.map((s) => (
            <li key={s.label}>
              <a href={s.href} rel="me noreferrer">
                {s.label}
              </a>
            </li>
          ))}
        </ul>
      </header>

      <section aria-labelledby="plain-about">
        <H2 id="plain-about">About</H2>
        {profile.about.map((p) => (
          <p key={p}>{p}</p>
        ))}
        <p>Languages: {profile.languages.join(", ")}.</p>
      </section>

      <section aria-labelledby="plain-highlights">
        <H2 id="plain-highlights">Highlights</H2>
        <ul className="plain-stats">
          {highlights.map((h) => (
            <li key={h.label}>
              <strong>{h.stat}</strong> {h.label}
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="plain-projects">
        <H2 id="plain-projects">Projects</H2>
        {projects.map((p) => (
          <article key={p.slug} className="plain-item" id={p.slug}>
            <H3>
              {p.url ? <a href={p.url}>{p.name}</a> : p.name} <span className="plain-meta">· {p.year}</span>
            </H3>
            <p className="plain-tagline">{p.tagline}</p>
            {p.description.map((d) => (
              <p key={d}>{d}</p>
            ))}
            <p className="plain-meta">
              {p.role}. Built with {p.stack.join(", ")}.
              {p.repo && (
                <>
                  {" "}
                  <a href={p.repo}>Source code</a>.
                </>
              )}
              {p.link && (
                <>
                  {" "}
                  <a href={p.link.href}>{p.link.label}</a>.
                </>
              )}
              {!p.url && p.note && <> {p.note}</>}
            </p>
          </article>
        ))}
      </section>

      <section aria-labelledby="plain-websites">
        <H2 id="plain-websites">{websitesTeaser.title}</H2>
        <p>{websitesTeaser.intro}</p>
        <ul>
          {sampleSites.map((site) => (
            <li key={site.slug}>
              <a href={`/websites/${site.slug}`}>
                {site.kind}: {site.name}
              </a>
              . {site.line}
            </li>
          ))}
        </ul>
        <p>
          <a href="/websites">{websitesTeaser.cta}</a>
        </p>
      </section>

      <section aria-labelledby="plain-experience">
        <H2 id="plain-experience">Experience</H2>
        {experience.map((e) => (
          <Timeline key={`${e.title}-${e.org}`} item={e} H3={H3} />
        ))}
      </section>

      <section aria-labelledby="plain-education">
        <H2 id="plain-education">Education</H2>
        {education.map((e) => (
          <Timeline key={`${e.title}-${e.org}`} item={e} H3={H3} />
        ))}
      </section>

      <section aria-labelledby="plain-stack">
        <H2 id="plain-stack">Tools I use</H2>
        <p>{stack.join(" · ")}</p>
      </section>

      <section aria-labelledby="plain-contact">
        <H2 id="plain-contact">Contact</H2>
        <ul>
          {socials.map((s) => (
            <li key={s.label}>
              {s.label}: <a href={s.href}>{s.handle}</a>
            </li>
          ))}
        </ul>
      </section>
    </article>
  );
}

function Timeline({ item, H3 }: { item: TimelineItem; H3: "h3" | "h4" }) {
  return (
    <div className="plain-item">
      <H3>
        {item.title}, {item.org}
      </H3>
      <p className="plain-meta">
        {item.period}
        {item.detail && ` · ${item.detail}`}
      </p>
      {item.points && (
        <ul>
          {item.points.map((pt) => (
            <li key={pt}>{pt}</li>
          ))}
        </ul>
      )}
      {item.link && (
        <p>
          <a href={item.link.href}>{item.link.label}</a>
        </p>
      )}
    </div>
  );
}
