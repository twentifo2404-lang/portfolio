import type { CSSProperties, ReactNode } from "react";
import type { Metadata, Viewport } from "next";
import { Sofia_Sans, Sofia_Sans_Extra_Condensed } from "next/font/google";
import { Reveal, ScrollScene } from "@/components/websites/motion";
import { Photo, Split } from "@/components/websites/parts";
import { Carriage } from "@/components/websites/pilates/Carriage";
import { Anchors, Hours, NextClass } from "@/components/websites/pilates/Clock";
import { IMG, LEVELS, LEVEL_ORDER, TEACHERS, TEACHER_ORDER } from "@/components/websites/pilates/data";
import { Coil, LevelMark } from "@/components/websites/pilates/marks";
import { Packs } from "@/components/websites/pilates/Packs";
import { Timetable } from "@/components/websites/pilates/Timetable";
import { SampleChip } from "@/components/websites/SampleChip";
import "./pilates.css";

// Tall and thin for everything that is a heading; the same family at normal width for everything that is read.
const display = Sofia_Sans_Extra_Condensed({ subsets: ["latin"], variable: "--ln-display" });
const sans = Sofia_Sans({ subsets: ["latin"], variable: "--ln-sans" });

export const metadata: Metadata = {
  title: "Lentur: sample pilates studio website",
  description: "A sample website for a made-up reformer pilates studio in Taman Tun Dr Ismail. Slide the carriage, pick a class, then pick your reformer.",
  alternates: { canonical: "/websites/pilates" },
  // A made-up business: keep it out of search results.
  robots: { index: false },
};

export const viewport: Viewport = { themeColor: "#e5e3dd" };

/** A section heading under its rail. The carriage on the rail stops further along for each section down the page. */
function Head({ id, title, at, children }: { id: string; title: string; at: number; children: ReactNode }) {
  return (
    <Reveal className="ln-head" style={{ "--at": at } as CSSProperties}>
      <span className="ln-head-rail" aria-hidden="true">
        <span />
      </span>
      <h2 id={id} className="ln-h2">
        <Split text={title} className="sx-rise" />
      </h2>
      <p className="ln-lede">{children}</p>
    </Reveal>
  );
}

const first = [
  { when: "Bring", what: "Water, and socks with grip on the soles. We sell the socks at the desk, RM\u00a035 a pair. Towels are on the shelf." },
  { when: "Come ten minutes early", what: "We fit the machine to you before the class starts: the headrest, the footbar, and how many springs." },
  { when: "Tell us first", what: "An old injury, a new one, a pregnancy. Before class, not halfway through. Nearly everything has another way of doing it." },
];

export default function PilatesPage() {
  return (
    <div className={`lentur ${display.variable} ${sans.variable}`}>
      <SampleChip name="Lentur" />
      <Anchors />
      <a className="ln-skip" href="#week">
        Skip to the timetable
      </a>

      <Carriage
        intro={
          <>
            <p className="ln-intro-line">
              <span>Eight machines, eight people,</span> <span>fifty minutes.</span>
            </p>
            <p className="ln-intro-text">A small reformer studio, up one flight of stairs in Taman Tun Dr Ismail.</p>
            <NextClass />
          </>
        }
      >
        <header className="ln-bar">
          <nav aria-label="Lentur">
            <ul>
              <li><a href="#week">Timetable</a></li>
              <li><a href="#packs">Prices</a></li>
              <li><a href="#first">First class</a></li>
              <li><a href="#teachers">Teachers</a></li>
              <li><a href="#visit">Visit</a></li>
            </ul>
          </nav>
          <a className="ln-btn ln-btn-small" href="#week">
            Book a class
          </a>
        </header>
        <Reveal as="h1" className="ln-name" margin="0px">
          <Split text="Lentur" by="char" className="sx-rise" />
        </Reveal>
      </Carriage>

      <main>
        <section id="week" tabIndex={-1} className="ln-sec" aria-labelledby="ln-week-title">
          <Head id="ln-week-title" title="This week." at={0.2}>
            Choose a class, then choose the machine you want. Today comes first, and the times are Kuala Lumpur&rsquo;s.
          </Head>
          <Timetable />
        </section>

        <section id="springs" tabIndex={-1} className="ln-sec" aria-labelledby="ln-springs-title">
          <Head id="ln-springs-title" title="Read the springs." at={0.36}>
            A reformer has no weights. The carriage is held by springs, and their colour says how hard they pull. Our levels go by the same three.
          </Head>
          <div className="ln-springs">
            <figure className="ln-springs-photo">
              <Reveal className="ln-open">
                <Photo src={`${IMG}/springs.webp`} alt="Five springs hooked side by side onto the steel bar of a reformer: one yellow, two blue, two red" width={1536} height={1024} />
              </Reveal>
            </figure>
            <Reveal as="ul" className="ln-levels">
              {LEVEL_ORDER.map((level, i) => (
                <li key={level} style={{ "--i": i } as CSSProperties}>
                  <h3>
                    {LEVELS[level].name} <span>{LEVELS[level].english}</span>
                  </h3>
                  <Coil tone={LEVELS[level].tone} teeth={22} className="ln-coil-long" />
                  <p>
                    <strong>{LEVELS[level].springs}.</strong> {LEVELS[level].note}
                  </p>
                </li>
              ))}
            </Reveal>
          </div>
        </section>

        <section id="packs" tabIndex={-1} className="ln-sec" aria-labelledby="ln-packs-title">
          <Head id="ln-packs-title" title="Pay by the pack." at={0.52}>
            No membership and no joining fee. Buy classes, and use them when you can.
          </Head>
          <Packs />
          <p className="ln-offer">
            <span>New to Lentur? Three classes for RM&nbsp;150, to use within fourteen days. Once per person.</span>
            <a className="ln-link" href="#packs" data-demo="On a real site this goes to payment for the three-class intro offer.">
              Take the intro offer
            </a>
          </p>
        </section>

        <ScrollScene as="figure" className="ln-room">
          <picture>
            <source media="(max-aspect-ratio: 1/1)" srcSet={`${IMG}/hero-tall.webp`} width={1024} height={1536} />
            <img src={`${IMG}/hero.webp`} alt="The studio before the first class: maple reformers on an oak floor, long bars of morning light, nobody in it" width={1536} height={1024} loading="lazy" decoding="async" draggable={false} />
          </picture>
        </ScrollScene>

        <section id="first" tabIndex={-1} className="ln-sec" aria-labelledby="ln-first-title">
          <Head id="ln-first-title" title="Your first class." at={0.68}>
            Book an Asas class to start. Nobody expects you to know the machine, and it takes one class to stop being afraid of it.
          </Head>
          <div className="ln-first">
            <div className="ln-first-words">
              <ol className="ln-first-list">
                {first.map((item) => (
                  <li key={item.when}>
                    <h3>{item.when}</h3>
                    <p>{item.what}</p>
                  </li>
                ))}
              </ol>
              <a className="ln-btn" href="#week" data-level="asas">
                Find an Asas class
              </a>
            </div>
            <div className="ln-first-photos">
              <figure>
                <Reveal className="ln-open">
                  <Photo src={`${IMG}/socks.webp`} alt="Two feet in pale grey socks with rubber dots on the soles, pressed against the padded footbar of a reformer" width={1536} height={1024} />
                </Reveal>
                <figcaption>Socks that grip, so your feet stay on the bar.</figcaption>
              </figure>
              <ScrollScene as="figure" className="ln-first-slides">
                <Reveal className="ln-open">
                  <Photo src={`${IMG}/shelf.webp`} alt="A maple shelf with rolled white towels, a carafe of water, three glasses and a tray of folded grip socks" width={1536} height={1024} />
                </Reveal>
                <figcaption>Towels, water and socks, by the door.</figcaption>
              </ScrollScene>
            </div>
          </div>
        </section>

        <section id="teachers" tabIndex={-1} className="ln-sec" aria-labelledby="ln-teachers-title">
          <Head id="ln-teachers-title" title="Who teaches." at={0.84}>
            Three people, each trained on the full apparatus. You will see the same faces every week.
          </Head>
          <ul className="ln-people">
            {TEACHER_ORDER.map((id, i) => {
              const person = TEACHERS[id];
              return (
                <li key={id} style={{ "--i": i } as CSSProperties}>
                  <Reveal className="ln-open">
                    <Photo src={person.photo} alt={person.alt} width={1024} height={1536} />
                  </Reveal>
                  <div className="ln-person">
                    <h3>{person.name}</h3>
                    <p className="ln-person-years">{person.years} years teaching</p>
                    <p className="ln-person-line">{person.line}</p>
                    <p className="ln-person-teaches">
                      <span className="sx-sr">Teaches </span>
                      {person.teaches.map((level) => (
                        <LevelMark key={level} level={level} />
                      ))}
                    </p>
                  </div>
                </li>
              );
            })}
          </ul>
        </section>

        <section id="visit" tabIndex={-1} className="ln-sec" aria-labelledby="ln-visit-title">
          <Head id="ln-visit-title" title="Come by." at={1}>
            Watch the end of a class from the bench by the wall before you book one. Most people do.
          </Head>
          <div className="ln-visit">
            <div className="ln-visit-where">
              <address>
                Level 1, 27 Jalan Lentik 3
                <br />
                Taman Tun Dr Ismail
                <br />
                60000 Kuala Lumpur
              </address>
              <div className="ln-visit-actions">
                <a className="ln-btn" href="#visit" data-demo="On a real site this opens WhatsApp with a message to the studio ready to send.">
                  Message us on WhatsApp
                </a>
                <a className="ln-btn ln-btn-line" href="#visit" data-demo="On a real site this opens Google Maps with the studio pinned.">
                  Get directions
                </a>
              </div>
            </div>
            <dl className="ln-visit-notes">
              <div>
                <dt>Stairs</dt>
                <dd>One flight, no lift. Tell us if that is a problem and we will sort something out.</dd>
              </div>
              <div>
                <dt>Parking</dt>
                <dd>Street bays in front. After 6 pm the lot behind the row is free.</dd>
              </div>
              <div>
                <dt>Write</dt>
                <dd>hello@lentur.example</dd>
              </div>
            </dl>
            <div className="ln-visit-hours">
              <h3>Desk hours</h3>
              <Hours />
            </div>
          </div>
        </section>
      </main>

      <footer className="ln-foot">
        <ScrollScene className="ln-foot-name" aria-label="Lentur">
          <span aria-hidden="true">
            {Array.from("Lentur").map((letter, i) => (
              <span key={i} style={{ "--i": i } as CSSProperties}>
                {letter}
              </span>
            ))}
          </span>
        </ScrollScene>
        <div className="ln-foot-row">
          <p>Lentur: supple, able to bend without breaking.</p>
          <p>Lentur Pilates, Taman Tun Dr Ismail, Kuala Lumpur</p>
          <p>hello@lentur.example</p>
        </div>
      </footer>
    </div>
  );
}
