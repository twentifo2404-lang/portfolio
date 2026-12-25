import type { CSSProperties, ReactNode } from "react";
import type { Metadata, Viewport } from "next";
import { Figtree, Unbounded } from "next/font/google";
import { Board } from "@/components/websites/laundry/Board";
import { Door } from "@/components/websites/laundry/Door";
import { FreeCount, OpenNow } from "@/components/websites/laundry/Live";
import { LoadCalc } from "@/components/websites/laundry/LoadCalc";
import { MACHINES, OUTLETS } from "@/components/websites/laundry/machines";
import { Peek } from "@/components/websites/laundry/Peek";
import { Steps } from "@/components/websites/laundry/Steps";
import { Reveal, ScrollScene } from "@/components/websites/motion";
import { Photo, Split } from "@/components/websites/parts";
import { SampleChip } from "@/components/websites/SampleChip";
import "./laundry.css";

const display = Unbounded({ subsets: ["latin"], variable: "--ps-display" });
const sans = Figtree({ subsets: ["latin"], variable: "--ps-sans" });

export const metadata: Metadata = {
  title: "Pusing: sample laundry website",
  description: "A sample website for a made-up 24-hour self-service dobi. See which machines are free, follow the four steps, and work out what your load costs.",
  alternates: { canonical: "/websites/laundry" },
  // A made-up business: keep it out of search results.
  robots: { index: false },
};

export const viewport: Viewport = { themeColor: "#c4b0ff" };

const IMG = "/websites/laundry";

const prices = [
  { name: "Wash, 14 kg", note: "Soap and softener included. 30 minutes.", price: "RM 5", photo: "drum" },
  { name: "Wash, 22 kg", note: "For bedding, a toto and big family loads.", price: "RM 9", photo: "toto" },
  { name: "Dryer", note: "Per 25-minute round, either size.", price: "RM 5", photo: "kedai" },
  { name: "Drop-off and fold", note: "We wash, dry and fold it. Per kilo, back in 24 hours.", price: "RM 4", photo: "lipat" },
  { name: "Baskets and trolleys", note: "And folding tables, at every outlet.", price: "Free", photo: "bakul" },
];

const photos = ["drum", "toto", "kedai", "lipat", "bakul"].map((id) => ({ id, src: `${IMG}/${id}.webp` }));

/** A photo that is unveiled from its bottom edge when it scrolls in, and drifts inside its frame as it passes. */
function Frame({ className, children }: { className: string; children: ReactNode }) {
  return (
    <Reveal className={`ps-frame ${className}`}>
      <ScrollScene className="ps-frame-in">{children}</ScrollScene>
    </Reveal>
  );
}

export default function LaundryPage() {
  return (
    <div className={`pusing ${display.variable} ${sans.variable}`}>
      <SampleChip name="Pusing" />
      <a className="ps-skip" href="#mesin">
        Skip to the free machines
      </a>

      <header className="ps-hero">
        <nav className="ps-nav" aria-label="Pusing">
          <a className="ps-brand" href="#top" aria-label="Pusing, home">
            <i aria-hidden="true" />
            Pusing
          </a>
          <ul>
            <li><a href="#mesin">Mesin</a></li>
            <li><a href="#cara">Cara guna</a></li>
            <li><a href="#harga">Harga</a></li>
            <li><a href="#hantar">Hantar &amp; lipat</a></li>
            <li><a href="#outlet">Outlet</a></li>
          </ul>
          <OpenNow />
        </nav>

        <div className="ps-hero-grid">
          <div className="ps-hero-copy">
            <h1 className="ps-hero-title" id="top">
              <span className="sx-sr">Pusing, a 24-hour self-service dobi. </span>
              {["Cuci.", "Kering.", "Lipat.", "Siap."].map((word, i) => (
                <span key={word}>
                  <span className="ps-line">
                    <span style={{ "--i": i } as CSSProperties}>{word}</span>
                  </span>{" "}
                  {i === 1 && <br className="ps-br" />}
                </span>
              ))}
            </h1>
            <p className="ps-hero-lead">
              Wash, dry, fold, done. A self-service dobi in Shah Alam, Bangi and Setapak that never closes. In and out in 55 minutes, from RM 5, by card or QR.
            </p>
            <div className="ps-hero-actions">
              <a className="ps-btn" href="#mesin">
                See free machines
              </a>
              <a className="ps-btn ps-btn-line" href="#outlet" data-demo="On a real site this opens Google Maps with your nearest Pusing pinned.">
                Get directions
              </a>
            </div>
          </div>
          <Door />
        </div>

        <ul className="ps-facts">
          <li>
            <a href="#mesin">
              <strong>
                <i aria-hidden="true" />
                <FreeCount outlet={0} /> of {MACHINES.length} machines free
              </strong>
              <span>at Seksyen 7, right now</span>
            </a>
          </li>
          <li>
            <strong>From RM 5 a wash</strong>
            <span>dryers RM 5 for 25 minutes</span>
          </li>
          <li>
            <strong>Open 24 hours</strong>
            <span>every day, public holidays too</span>
          </li>
        </ul>
      </header>

      <main>
        <Board />
        <Steps />

        <section id="harga" className="ps-prices" aria-labelledby="ps-prices-title">
          <Reveal className="ps-head">
            <h2 id="ps-prices-title" className="ps-h2">
              <Split text="Harga" className="sx-rise" />
            </h2>
            <p>Prices. The same at every outlet, at any hour, and nothing to top up first.</p>
          </Reveal>
          <Peek photos={photos}>
            <ul className="ps-price-list">
              {prices.map((p) => (
                <li key={p.name} className="ps-price" data-photo={p.photo}>
                  <Photo src={`${IMG}/${p.photo}.webp`} alt="" width={160} height={160} className="ps-price-thumb" />
                  <h3 className="ps-price-name">{p.name}</h3>
                  <p className="ps-price-note">{p.note}</p>
                  <p className="ps-price-rm">{p.price}</p>
                </li>
              ))}
            </ul>
          </Peek>
        </section>

        <section id="muatan" className="ps-load" aria-labelledby="ps-load-title">
          <Reveal className="ps-head">
            <h2 id="ps-load-title" className="ps-h2">
              <Split text="Muat tak?" className="sx-rise" />
            </h2>
            <p>Will it fit? Count what is in your basket and we will tell you which machine to use and what it comes to.</p>
          </Reveal>
          <div className="ps-load-grid">
            <Frame className="ps-load-photo">
              <Photo src={`${IMG}/bakul.webp`} alt="An orange laundry basket piled with lilac, white and navy clothes" width={1000} height={1000} />
            </Frame>
            <LoadCalc />
          </div>
        </section>

        <section id="hantar" className="ps-drop" aria-labelledby="ps-drop-title">
          <Reveal className="ps-head">
            <h2 id="ps-drop-title" className="ps-h2">
              <Split text="Tak sempat? Kami basuhkan." className="sx-rise" />
            </h2>
            <p>No time? We will wash it for you. Leave the bag at the counter of any outlet before 10 pm and collect it washed, dried and folded the next day.</p>
          </Reveal>
          <Frame className="ps-drop-a">
            <Photo src={`${IMG}/toto.webp`} alt="Two hands pulling a thick white comforter out of a large dryer" width={1536} height={1024} />
          </Frame>
          <Frame className="ps-drop-b">
            <Photo src={`${IMG}/lipat.webp`} alt="A neat stack of folded lilac, white and orange T-shirts and towels" width={1000} height={1000} />
          </Frame>
          <div className="ps-drop-deal">
            <p className="ps-drop-price">
              <strong>RM 4</strong>
              <span>a kilo, 3 kg minimum</span>
            </p>
            <ul>
              <li>Back in 24 hours</li>
              <li>Whites and colours washed apart</li>
              <li>Folded, bagged and labelled with your name</li>
            </ul>
            <a className="ps-btn" href="#hantar" data-demo="On a real site this opens WhatsApp with a drop-off order ready to send.">
              Book a drop-off on WhatsApp
            </a>
          </div>
        </section>

        <section id="outlet" className="ps-outlets" aria-labelledby="ps-outlets-title">
          <Reveal className="ps-head">
            <h2 id="ps-outlets-title" className="ps-h2">
              <Split text="Tiga outlet, 24 jam" className="sx-rise" />
            </h2>
            <p>Three outlets, open all day and all night. Someone is on site from 8 am to 10 pm; the machines never stop.</p>
          </Reveal>
          <ul className="ps-outlet-list">
            {OUTLETS.map((o, i) => (
              <li key={o.name}>
                <h3>
                  {o.name}
                  <span>{o.town}</span>
                </h3>
                <p className="ps-outlet-free">
                  <i aria-hidden="true" />
                  <FreeCount outlet={i} /> of {MACHINES.length} machines free now
                </p>
                <address>{o.address}</address>
                <p>8 washers, 6 dryers. {o.note}</p>
                <a href="#outlet" data-demo={`On a real site this opens Google Maps with Pusing ${o.name} pinned.`}>
                  Directions to {o.name}
                </a>
              </li>
            ))}
          </ul>
        </section>
      </main>

      <footer className="ps-foot">
        <Reveal as="p" className="ps-foot-big">
          <Split text="Pusing" by="char" className="sx-rise" />
        </Reveal>
        <div className="ps-foot-row">
          <p>Cuci. Kering. Lipat. Siap.</p>
          <p>Shah Alam, Bangi and Setapak. Open 24 hours.</p>
          <p>Card, QR and e-wallets. No coins.</p>
        </div>
      </footer>
    </div>
  );
}
