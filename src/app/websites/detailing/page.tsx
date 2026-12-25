import type { Metadata, Viewport } from "next";
import { Lexend, Lexend_Giga } from "next/font/google";
import { Correction } from "@/components/websites/detailing/Correction";
import { Lamp } from "@/components/websites/detailing/Lamp";
import { Packages } from "@/components/websites/detailing/Packages";
import { Process } from "@/components/websites/detailing/Process";
import { Slots } from "@/components/websites/detailing/Slots";
import { Wash } from "@/components/websites/detailing/Wash";
import { Reveal, ScrollScene } from "@/components/websites/motion";
import { Photo } from "@/components/websites/parts";
import { SampleChip } from "@/components/websites/SampleChip";
import "./detailing.css";

const display = Lexend_Giga({ subsets: ["latin"], variable: "--kl-display" });
const sans = Lexend({ subsets: ["latin"], variable: "--kl-sans" });

const IMG = "/websites/detailing";

export const metadata: Metadata = {
  title: "Kilat: sample car detailing website",
  description: "A sample website for a made-up detailing and ceramic coating studio in Shah Alam. Scroll to wash the car.",
  alternates: { canonical: "/websites/detailing" },
  // A made-up business: keep it out of search results.
  robots: { index: false },
};

export const viewport: Viewport = { themeColor: "#000000" };

/** A section heading under its own light strip. The strip flickers on as the section arrives, and lights the heading. */
function Head({ id, title, children }: { id: string; title: string; children?: React.ReactNode }) {
  return (
    <Reveal className="kl-head">
      <span className="kl-tube" aria-hidden="true" />
      <h2 id={id} className="kl-h2">
        {title}
      </h2>
      {children && <p className="kl-lead">{children}</p>}
    </Reveal>
  );
}

/** A wide photograph that opens from the top as it arrives, and drifts inside its frame as the page scrolls. */
function Band({ src, alt, children }: { src: string; alt: string; children: React.ReactNode }) {
  return (
    <figure className="kl-band">
      <Reveal className="kl-unveil">
        <ScrollScene className="kl-band-frame">
          <Photo src={src} alt={alt} width={1536} height={1024} />
        </ScrollScene>
      </Reveal>
      <figcaption>{children}</figcaption>
    </figure>
  );
}

export default function DetailingPage() {
  return (
    <div className={`kilat ${display.variable} ${sans.variable}`}>
      <SampleChip name="Kilat" />
      <a className="kl-skip" href="#correction">
        Skip to the work
      </a>

      <Wash>
        <header className="kl-bar">
          <a className="kl-brand" href="#kl-top" aria-label="Kilat, back to the top">
            Kilat
          </a>
          <nav aria-label="Kilat">
            <ul>
              <li><a href="#correction">Before and after</a></li>
              <li><a href="#packages">Packages</a></li>
              <li><a href="#process">Process</a></li>
            </ul>
          </nav>
          <a className="kl-btn kl-btn-amber kl-btn-small" href="#book">
            Book a slot
          </a>
        </header>
      </Wash>

      <main>
        <section id="correction" className="kl-sec" aria-labelledby="correction-title">
          <Head id="correction-title" title="Swirl marks, gone.">
            Those fine circles you see under a petrol station canopy are scratches in the clear coat. Paint correction levels them out. Drag the divider:
            same panel, same lamp.
          </Head>
          <Correction />
        </section>

        <section id="coating" className="kl-sec kl-sec-wide" aria-labelledby="coating-title">
          <Head id="coating-title" title="Air pun tak nak lekat.">
            Even water won&rsquo;t stick. A 9H ceramic coat leaves the paint so slick that water has nothing to hold on to.{" "}
            <span className="kl-if-mouse">Move the lamp with your pointer.</span>
            <span className="kl-if-touch">Drag the lamp with a finger.</span>
          </Head>
          <Reveal className="kl-unveil">
            <Lamp />
          </Reveal>
          <dl className="kl-specs">
            <div>
              <dt>Hardness</dt>
              <dd>9H</dd>
            </div>
            <div>
              <dt>Water contact angle</dt>
              <dd>above 110°</dd>
            </div>
            <div>
              <dt>Warranty</dt>
              <dd>3 years</dd>
            </div>
          </dl>
        </section>

        <section id="packages" className="kl-sec" aria-labelledby="packages-title">
          <Head id="packages-title" title="Pick a package.">
            Prices go by the size of the car, and they are the whole price: no add-ons at the counter.
          </Head>
          <Packages />
        </section>

        <section id="process" className="kl-sec" aria-labelledby="process-title">
          <Head id="process-title" title="Six steps. Two days.">
            A coating is only as good as the paint under it, so most of the job happens before the bottle is opened.
          </Head>
          <Band src={`${IMG}/polish.webp`} alt="Gloved hands guiding a polishing machine across a dark door panel under an inspection lamp">
            Compounding a door. The lamp shows every mark the pad still has to take out.
          </Band>
          <Process />
          <Band src={`${IMG}/interior.webp`} alt="A black leather seat and dashboard, spotless, in raking light">
            While the coating cures we do the cabin: leather cleaned and fed, vents brushed out, glass left streak-free.
          </Band>
        </section>

        <section id="book" className="kl-sec kl-book" aria-labelledby="book-title">
          <Head id="book-title" title="Tempah slot.">
            Book a slot. We take three cars a day, by appointment, so each one gets a bay and a detailer to itself.
          </Head>
          <div className="kl-book-grid">
            <div className="kl-book-info">
              <div className="kl-book-actions">
                <a className="kl-btn kl-btn-amber" href="#book" data-demo="On a real site this opens WhatsApp with a booking message ready to send.">
                  Book on WhatsApp
                </a>
                <a className="kl-btn kl-btn-ghost" href="#book" data-demo="On a real site this opens Google Maps with the studio pinned.">
                  Get directions
                </a>
              </div>
              <dl className="kl-where">
                <div>
                  <dt>Studio</dt>
                  <dd>
                    <address>
                      12 Jalan Kilang 15/3, Seksyen 15
                      <br />
                      40200 Shah Alam, Selangor
                    </address>
                  </dd>
                </div>
                <div>
                  <dt>Hours</dt>
                  <dd>
                    Tuesday to Sunday, 9 am to 7 pm
                    <br />
                    Closed on Mondays
                  </dd>
                </div>
                <div>
                  <dt>Drop-off</dt>
                  <dd>Leave the car with us. There is a surau and a mamak two doors down.</dd>
                </div>
              </dl>
            </div>
            <div className="kl-book-slots">
              <h3>Next free slots</h3>
              <Slots />
            </div>
          </div>
        </section>
      </main>

      <footer className="kl-foot">
        <Reveal className="kl-foot-mark" margin="0px 0px -8% 0px">
          <p aria-label="Kilat">
            <span aria-hidden="true">Kilat</span>
          </p>
        </Reveal>
        <div className="kl-foot-row">
          <p>Kilat Detailing Studio, Seksyen 15, Shah Alam</p>
          <p>Kilat macam baru keluar kilang.</p>
          <p>Tuesday to Sunday, 9 am to 7 pm</p>
        </div>
      </footer>
    </div>
  );
}
