import type { Metadata, Viewport } from "next";
import { Bodoni_Moda, Hanken_Grotesk } from "next/font/google";
import { Reveal } from "@/components/websites/motion";
import { Photo } from "@/components/websites/parts";
import { SampleChip } from "@/components/websites/SampleChip";
import { Aftercare } from "@/components/websites/salon/Aftercare";
import { Anchors } from "@/components/websites/salon/Anchors";
import { Bar } from "@/components/websites/salon/Bar";
import { BookShade } from "@/components/websites/salon/BookShade";
import { IMG } from "@/components/websites/salon/data";
import { Hero } from "@/components/websites/salon/Hero";
import { HoursTable, OpenNow } from "@/components/websites/salon/Hours";
import { Prices } from "@/components/websites/salon/Prices";
import { Salon } from "@/components/websites/salon/Salon";
import { Team } from "@/components/websites/salon/Team";
import "./salon.css";

const display = Bodoni_Moda({ subsets: ["latin"], axes: ["opsz"], variable: "--hl-display" });
const sans = Hanken_Grotesk({ subsets: ["latin"], variable: "--hl-sans" });

export const metadata: Metadata = {
  title: "Helai: sample hair salon website",
  description:
    "A sample website for a made-up colour salon in Bangsar: one model in five hair colours, a shade card you draw a finger along, and a page that takes its colour from her hair.",
  alternates: { canonical: "/websites/salon" },
  // A made-up business: keep it out of search results.
  robots: { index: false },
};

export const viewport: Viewport = { themeColor: "#efedea" };

export default function SalonPage() {
  return (
    <Salon className={`helai ${display.variable} ${sans.variable}`}>
      <SampleChip name="Helai" />
      <Anchors />
      <a className="hl-skip" href="#prices">
        Skip to the prices
      </a>

      <header id="top" tabIndex={-1} className="hl-top">
        <p className="hl-top-place">Hair colour studio, Bangsar</p>
        <nav aria-label="Helai">
          <ul>
            <li>
              <a href="#prices">Prices</a>
            </li>
            <li>
              <a href="#team">Team</a>
            </li>
            <li>
              <a href="#bilik">Bilik tertutup</a>
            </li>
            <li>
              <a href="#visit">Visit</a>
            </li>
          </ul>
        </nav>
        <div className="hl-top-end">
          <OpenNow className="hl-top-open" />
          <BookShade className="hl-btn-slim" />
        </div>
      </header>

      <main>
        <Hero />
        <Bar />
        <Prices />
        <Team />

        <section id="bilik" tabIndex={-1} className="hl-bilik" aria-labelledby="hl-bilik-title">
          <Reveal className="hl-photo hl-bilik-photo">
            <Photo
              src={`${IMG}/room.webp`}
              alt="The private room: a black chair before an arched mirror, a lit wall lamp, and a heavy oatmeal curtain drawn half across"
              width={1536}
              height={1024}
            />
          </Reveal>
          <div className="hl-bilik-text">
            <h2 id="hl-bilik-title" className="hl-h2" lang="ms">
              Bilik tertutup
            </h2>
            <p className="hl-bilik-lead">A closed room, for clients who wear the hijab.</p>
            <ul>
              <li>One chair and one mirror, behind a curtain that closes from wall to wall.</li>
              <li>Women only. Nadia or Thivya does everything, the wash included.</li>
              <li>The same prices. Ask when you book, and the room is yours until your tudung is back on.</li>
            </ul>
          </div>
        </section>

        <Aftercare />

        <section id="visit" tabIndex={-1} className="hl-visit-us" aria-labelledby="hl-visit-title">
          <Reveal className="hl-photo hl-visit-photo">
            <Photo
              src={`${IMG}/interior.webp`}
              alt="The studio by day: three black chairs along a wall of arched mirrors, facing tall windows over the shophouses"
              width={1536}
              height={1024}
            />
          </Reveal>
          <div className="hl-visit-body">
            <h2 id="hl-visit-title" className="hl-h2">
              Visit
            </h2>
            <div className="hl-visit-where">
              <address>
                First floor, 12 Jalan Sisir
                <br />
                Bangsar, 59100 Kuala Lumpur
              </address>
              <p>Six parking bays behind the building, RM 3 an hour. If you are in for colour, the parking is on us.</p>
              <p className="hl-actions">
                <a className="hl-btn" href="#visit" data-demo="On a real site this opens WhatsApp with the studio’s number.">
                  WhatsApp the studio
                </a>
                <a className="hl-btn hl-btn-line" href="#visit" data-demo="On a real site this opens Google Maps with the studio pinned.">
                  Open in Maps
                </a>
              </p>
            </div>
            <HoursTable />
          </div>
        </section>
      </main>

      <footer className="hl-foot">
        <p className="hl-foot-word" aria-hidden="true">
          Helai
        </p>
        <div className="hl-foot-row">
          <p>
            <span lang="ms">Sehelai rambut</span>: a single strand of hair.
          </p>
          <p>First floor, 12 Jalan Sisir, Bangsar</p>
          <p>Cash, cards and DuitNow QR</p>
        </div>
      </footer>
    </Salon>
  );
}
