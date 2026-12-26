import type { CSSProperties } from "react";
import type { Metadata, Viewport } from "next";
import { Schibsted_Grotesk, Spline_Sans_Mono } from "next/font/google";
import { Anchors } from "@/components/websites/renovation/Anchors";
import { finished, IMG, ledger } from "@/components/websites/renovation/data";
import { Diary } from "@/components/websites/renovation/Diary";
import { Estimator } from "@/components/websites/renovation/Estimator";
import { Job } from "@/components/websites/renovation/Job";
import { StartSpan } from "@/components/websites/renovation/StartSpan";
import { Reveal } from "@/components/websites/motion";
import { Photo } from "@/components/websites/parts";
import { SampleChip } from "@/components/websites/SampleChip";
import "./renovation.css";

const grotesk = Schibsted_Grotesk({ subsets: ["latin"], variable: "--sp-grotesk" });
const mono = Spline_Sans_Mono({ subsets: ["latin"], variable: "--sp-mono" });

export const metadata: Metadata = {
  title: "Siap: sample renovation contractor website",
  description:
    "A sample website for a made-up renovation contractor in Petaling Jaya that promises the handover date. Scroll through one kitchen, week by week.",
  alternates: { canonical: "/websites/renovation" },
  // A made-up business: keep it out of search results.
  robots: { index: false },
};

export const viewport: Viewport = { themeColor: "#f1f0ec" };

/** The three photographs together, in weeks: the scale that they and the bars below them are drawn to. */
const allWeeks = finished.reduce((sum, job) => sum + job.taken, 0);

export default function RenovationPage() {
  return (
    <div className={`siap ${grotesk.variable} ${mono.variable}`}>
      <SampleChip name="Siap" />
      <Anchors />
      <a className="sp-skip" href="#main">
        Skip to the content
      </a>

      <header className="sp-top" id="top">
        <nav className="sp-nav" aria-label="Siap">
          <a className="sp-logo" href="#top" aria-label="Siap, top of the page">
            Siap
          </a>
          <ul>
            <li>
              <a href="#job">The eight weeks</a>
            </li>
            <li>
              <a href="#estimate">Estimate</a>
            </li>
            <li>
              <a href="#record">Finished jobs</a>
            </li>
            <li>
              <a href="#how">How a job runs</a>
            </li>
            <li>
              <a href="#visit">Visit</a>
            </li>
          </ul>
          <a className="sp-btn" href="#estimate">
            Price my renovation
          </a>
        </nav>

        <div className="sp-hero">
          <h1 className="sp-h1" lang="ms">
            Siap ikut tarikh.
          </h1>
          <div className="sp-hero-say">
            <p>Done by the date. Fixed-price renovation in Petaling Jaya, with RM 100 off for every day we run late.</p>
            <a className="sp-btn" href="#estimate">
              Price my renovation
            </a>
          </div>
          <StartSpan />
        </div>
      </header>

      <main id="main">
        <Job />

        <section id="estimate" className="sp-price" aria-labelledby="sp-price-title">
          <div className="sp-board">
            <Photo
              src={`${IMG}/samples.webp`}
              alt="Samples laid out on a sheet of birch plywood: six laminate and veneer chips, two porcelain tiles, a quartz offcut, a matt black tap, two handles, a tape measure and a pencil"
              width={1536}
              height={1024}
            />
          </div>
          <div className="sp-paper">
            <h2 id="sp-price-title" className="sp-h2">
              What would mine cost?
            </h2>
            <Estimator />
          </div>
        </section>

        <section id="record" className="sp-record" aria-labelledby="sp-record-title" style={{ "--all": allWeeks } as CSSProperties}>
          <div className="sp-head">
            <h2 id="sp-record-title" className="sp-h2">
              Planned, and taken.
            </h2>
            <p>Our last six handovers. The wider the photograph, the longer the job: these three are drawn to one scale of weeks.</p>
          </div>

          {/* Scrolls sideways where the screen is too narrow for eighteen weeks. */}
          <ul className="sp-jobs" aria-label="Three finished jobs">
            {finished.map((job) => (
              <Reveal as="li" key={job.id} style={{ "--weeks": job.taken } as CSSProperties}>
                <div className="sp-jobs-frame" style={{ "--focus": job.focus } as CSSProperties}>
                  <Photo src={`${IMG}/${job.photo}.webp`} alt={job.alt} width={1536} height={1024} />
                </div>
                <div className="sp-weeks" aria-hidden="true">
                  <span />
                  <span />
                </div>
                <h3>{job.job}</h3>
                <p>
                  {job.place}, {job.size}
                </p>
                <p>
                  Planned {job.planned} weeks, taken {job.taken}
                </p>
                <p>{job.band}</p>
              </Reveal>
            ))}
          </ul>

          <ul className="sp-ledger">
            {ledger.map((row) => (
              <Reveal as="li" key={`${row.job}-${row.place}`} style={{ "--weeks": row.planned, "--late": row.late / 7 } as CSSProperties}>
                <h3>{row.job}</h3>
                <p>
                  {row.place}, {row.size}
                </p>
                <div className="sp-weeks" aria-hidden="true">
                  <span />
                  <span />
                  {row.late > 0 && <span />}
                </div>
                <p className="sp-ledger-taken">
                  Planned {row.planned} weeks, taken {row.late > 0 ? `${row.planned} weeks and ${row.late} days` : row.planned}
                </p>
                <p className="sp-ledger-band">{row.band}</p>
                {row.late > 0 && <p className="sp-ledger-late">RM {row.late * 100} taken off the bill</p>}
              </Reveal>
            ))}
          </ul>
        </section>

        <section id="how" className="sp-how" aria-labelledby="sp-how-title">
          <figure className="sp-farid">
            <Photo
              src={`${IMG}/supervisor.webp`}
              alt="Farid, the site supervisor, in a navy polo shirt with a closed tablet at his side, standing in a half-finished kitchen"
              width={1470}
              height={980}
            />
            <figcaption>Farid Ismail, site supervisor. Fourteen years on site, the last six with Siap.</figcaption>
          </figure>
          <div className="sp-rules">
            <h2 id="sp-how-title" className="sp-h2">
              How a job runs
            </h2>
            <ul>
              <li>
                <h3>One price</h3>
                <p>A fixed quote after one site visit, itemised trade by trade. If we missed something on the survey, that is our cost and not yours.</p>
              </li>
              <li>
                <h3>One person</h3>
                <p>Farid runs your job from survey to handover. He is on site every morning, and he is the only one you ever need to message.</p>
              </li>
              <li>
                <h3>One photograph a day</h3>
                <p>Every working day by 6 pm you are sent a photograph and two lines: what was done, and what comes next.</p>
              </li>
            </ul>
          </div>
          <div className="sp-log">
            <h3>Six of the forty photographs sent to the owner of the Seksyen 17 kitchen</h3>
            <Diary />
          </div>
        </section>

        <section className="sp-promise" aria-labelledby="sp-promise-title">
          <Photo
            src={`${IMG}/joinery.webp`}
            alt="A hand holding a steel engineer's square into the corner of a birch-plywood drawer to check that it is square"
            width={1536}
            height={1024}
          />
          <div>
            <h2 id="sp-promise-title" className="sx-sr">
              What we guarantee
            </h2>
            <p className="sp-promise-fig">RM 100 a day</p>
            <p>comes off your bill for every day we hand over late. It is written into the contract as a deduction, so you never have to ask for it.</p>
            <p className="sp-promise-fig">12 months</p>
            <p>is the defects period. If anything we built fails in its first year, we come back and put it right at our own cost.</p>
          </div>
        </section>

        <section id="visit" className="sp-visit" aria-labelledby="sp-visit-title">
          <div className="sp-visit-say">
            <h2 id="sp-visit-title" className="sp-h2">
              Bring a floor plan.
            </h2>
            <p>
              The showroom has every door, tile and worktop from the estimator on the wall, so you can choose in daylight. A site visit is free and takes about
              an hour.
            </p>
            <div className="sp-visit-do">
              <a className="sp-btn" href="#visit" data-demo="On a real site this opens a calendar to book a free site visit.">
                Book a site visit
              </a>
              <a className="sp-btn" data-quiet="" href="#visit" data-demo="On a real site this opens WhatsApp, ready for you to send your floor plan.">
                WhatsApp a floor plan
              </a>
            </div>
          </div>
          <dl className="sp-where">
            <div>
              <dt>Showroom</dt>
              <dd>
                <address>
                  12 Lorong Siku 2
                  <br />
                  46200 Petaling Jaya, Selangor
                </address>
                <a href="#visit" data-demo="On a real site this opens Google Maps with the showroom pinned.">
                  Get directions
                </a>
              </dd>
            </div>
            <div>
              <dt>Open</dt>
              <dd>
                Monday to Saturday, 9 am to 6 pm
                <br />
                Closed on Sundays and public holidays
              </dd>
            </div>
            <div>
              <dt>Write to</dt>
              <dd>kerja@siap.example</dd>
            </div>
          </dl>
        </section>
      </main>

      <footer className="sp-foot">
        <p className="sp-foot-say" lang="ms">
          Siap ikut tarikh, atau kami bayar.
        </p>
        <p className="sp-foot-small">
          <span>Done by the date, or we pay.</span>
          <span>Siap Renovation, Petaling Jaya</span>
        </p>
      </footer>
    </div>
  );
}
