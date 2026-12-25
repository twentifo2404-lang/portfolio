import type { Metadata, Viewport } from "next";
import { Anybody, Bodoni_Moda, Fraunces, Geologica, Gloock, Lexend_Giga, Schibsted_Grotesk, Sofia_Sans_Extra_Condensed, Unbounded } from "next/font/google";
import Link from "next/link";
import type { CSSProperties } from "react";
import { Stack } from "@/components/websites/index/Stack";
import { Reveal } from "@/components/websites/motion";
import { Photo, Split } from "@/components/websites/parts";
import { EmailLink, WhatsAppLink } from "@/components/Contact";
import { profile, socials, whatsappLink } from "@/content/portfolio";
import { sampleSites } from "@/content/websites";
import "./index.css";

// Each sample's name is set in that sample's own typeface.
const cafe = Gloock({ weight: "400", subsets: ["latin"], variable: "--wb-cafe" });
const laundry = Unbounded({ subsets: ["latin"], variable: "--wb-laundry" });
const apparel = Anybody({ subsets: ["latin"], axes: ["wdth"], variable: "--wb-apparel" });
const detailing = Lexend_Giga({ subsets: ["latin"], variable: "--wb-detailing" });
const homestay = Fraunces({ subsets: ["latin"], axes: ["SOFT"], variable: "--wb-homestay" });
const salon = Bodoni_Moda({ subsets: ["latin"], variable: "--wb-salon" });
const dental = Geologica({ subsets: ["latin"], variable: "--wb-dental" });
const pilates = Sofia_Sans_Extra_Condensed({ subsets: ["latin"], variable: "--wb-pilates" });
const renovation = Schibsted_Grotesk({ subsets: ["latin"], variable: "--wb-renovation" });
const fonts = [cafe, laundry, apparel, detailing, homestay, salon, dental, pilates, renovation].map((f) => f.variable).join(" ");

export const metadata: Metadata = {
  title: `Sample websites for businesses: ${profile.name}`,
  description:
    "Nine sample websites for nine kinds of business: a café, a laundry, a clothing label, a car detailing studio, a homestay, a hair salon, a dental clinic, a pilates studio and a renovation contractor. Each designed and animated from scratch.",
  alternates: { canonical: "/websites" },
};

export const viewport: Viewport = { themeColor: "#080b16" };

const kinds = ["café.", "laundry.", "clothing label.", "detailing studio.", "homestay.", "hair salon.", "dental clinic.", "pilates studio.", "renovation firm."];

const promises = [
  { title: "Designed around what you do.", text: "No templates. The kopitiam gets a menu that shows each dish as you point at it, the dobi gets a live machine board, the homestay gets a whole day to scroll through." },
  { title: "Made for phones first.", text: "Most customers arrive from WhatsApp or Instagram on mobile data, so every page is checked on a small screen before a big one." },
  { title: "Fast.", text: "These pages are plain files served from Cloudflare's network. They open almost at once, anywhere in Malaysia." },
  { title: "Wired to how you take orders.", text: "WhatsApp, Google Maps, a booking calendar or online payment: the buttons marked as demos here would be connected for real." },
  { title: "In Malay, English or both.", text: "Written the way your customers actually talk." },
];

export default function WebsitesPage() {
  const telegram = socials.find((s) => s.label === "Telegram");
  const subject = "A website for my business";
  const hello = "Hi, I saw your sample websites. I need one for my business.";
  // WhatsApp is the main way in wherever there is a number for it. Without one, email takes its place.
  const hasWhatsApp = whatsappLink(hello) !== null;

  return (
    <div className={`wb ${fonts}`}>
      <a className="wb-skip" href="#samples">
        Skip to the samples
      </a>

      <header className="wb-top">
        <Link href="/" className="wb-name font-display">
          {profile.name}
        </Link>
        <nav aria-label="Site">
          <Link href="/">Portfolio</Link>
          {hasWhatsApp ? (
            <WhatsAppLink message={hello} className="wb-pill wa-plain">
              WhatsApp me
            </WhatsAppLink>
          ) : (
            <EmailLink subject={subject} className="wb-pill">
              Get in touch
            </EmailLink>
          )}
        </nav>
      </header>

      <main>
        <section className="wb-hero">
          <h1 className="font-display">
            <span className="wb-h1-line">
              <Split text="A website for your" className="wb-h1-rise" />
            </span>
            <span className="sx-sr"> business.</span>
            <span className="wb-kinds" aria-hidden="true">
              <span className="wb-kinds-track">
                {[...kinds, kinds[0]].map((kind, i) => (
                  <span key={i}>{kind}</span>
                ))}
              </span>
            </span>
          </h1>
          <div className="wb-hero-row">
            <p>
              Nine sample sites for nine made-up Malaysian businesses. Each one is designed from scratch around what that business does, with its own look and
              its own animations. Open one and play with it.
            </p>
            <div className="wb-actions">
              <a className="wb-btn wb-btn-blue" href="#samples">
                See the samples
              </a>
              {hasWhatsApp ? (
                <WhatsAppLink message={hello} className="wb-btn wa-btn">
                  Ask on WhatsApp
                </WhatsAppLink>
              ) : (
                <EmailLink subject={subject} className="wb-btn wb-btn-line">
                  Ask about yours
                </EmailLink>
              )}
            </div>
          </div>
          <nav className="wb-jump" aria-label="Samples by kind of business">
            <p>Or go straight to your kind of business:</p>
            <ul>
              {sampleSites.map((site) => (
                <li key={site.slug}>
                  <Link href={`/websites/${site.slug}`}>{site.kind}</Link>
                </li>
              ))}
            </ul>
          </nav>
        </section>

        <section id="samples" aria-label="Sample websites">
          <Stack>
            {sampleSites.map((site, i) => (
              <li
                key={site.slug}
                className="wb-panel"
                data-site={site.slug}
                style={{ "--i": i, "--panel": site.panel, "--ink": site.ink, "--accent": site.accent, "--accent-ink": site.accentInk } as CSSProperties}
              >
                <article className="wb-card">
                  <div className="wb-card-text">
                    <p className="wb-kind">{site.kind}</p>
                    <h2 style={{ fontFamily: `var(--wb-${site.slug}), var(--font-display), sans-serif` }}>{site.name}</h2>
                    <p className="wb-where">{site.where}</p>
                    <p className="wb-line">{site.line}</p>
                    <ul className="wb-tries" aria-label="Things to try">
                      {site.tries.map((t) => (
                        <li key={t}>{t}</li>
                      ))}
                    </ul>
                    <Link className="wb-btn wb-btn-accent" href={`/websites/${site.slug}`}>
                      Open {site.name}
                    </Link>
                  </div>
                  <Link className="wb-shots" href={`/websites/${site.slug}`} tabIndex={-1} aria-hidden="true">
                    <span className="wb-browser">
                      <span className="wb-browser-bar">
                        <i />
                        <i />
                        <i />
                      </span>
                      <Photo src={`/websites/shots/${site.slug}-desktop.webp`} alt="" width={1440} height={900} eager={i === 0} />
                    </span>
                    <span className="wb-phone">
                      <Photo src={`/websites/shots/${site.slug}-mobile.webp`} alt="" width={780} height={1560} eager={i === 0} />
                    </span>
                  </Link>
                </article>
              </li>
            ))}
          </Stack>
        </section>

        <section className="wb-offer" aria-labelledby="offer-title">
          <Reveal>
            <h2 id="offer-title" className="font-display">
              <Split text="Yours would be built the same way." className="sx-rise" />
            </h2>
          </Reveal>
          <ul className="wb-promises">
            {promises.map((p) => (
              <Reveal as="li" key={p.title}>
                <h3>{p.title}</h3>
                <p>{p.text}</p>
              </Reveal>
            ))}
          </ul>
        </section>

        <section className="wb-ask" aria-labelledby="ask-title">
          <h2 id="ask-title" className="font-display">
            Have a business that needs one?
          </h2>
          <div className="wb-ask-row">
            <p>Tell me what you sell and how customers reach you today. I&apos;ll come back with what I would build for you.</p>
            <div className="wb-actions">
              <WhatsAppLink message={hello} className="wb-btn wa-dark">
                WhatsApp me
              </WhatsAppLink>
              <EmailLink subject={subject} className={`wb-btn ${hasWhatsApp ? "wb-btn-darkline" : "wb-btn-dark"}`}>
                Email me
              </EmailLink>
              {telegram && (
                <a className="wb-btn wb-btn-darkline" href={telegram.href} target="_blank" rel="noreferrer">
                  Message on Telegram
                </a>
              )}
            </div>
          </div>
        </section>
      </main>

      <footer className="wb-foot">
        <p>
          Built by <Link href="/">{profile.name}</Link>. The businesses on this page are made up; the websites are real.
        </p>
      </footer>
    </div>
  );
}
