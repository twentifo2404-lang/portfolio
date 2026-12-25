import type { Metadata, Viewport } from "next";
import { Gloock, Instrument_Sans } from "next/font/google";
import type { CSSProperties } from "react";
import { Anchors } from "@/components/websites/cafe/Anchors";
import { HoursTable, OpenNow } from "@/components/websites/cafe/Hours";
import { MenuPeek } from "@/components/websites/cafe/MenuPeek";
import { Roast } from "@/components/websites/cafe/Roast";
import { Reveal, ScrollScene } from "@/components/websites/motion";
import { Marquee, Photo, Split } from "@/components/websites/parts";
import { SampleChip } from "@/components/websites/SampleChip";
import "./cafe.css";

const display = Gloock({ weight: "400", subsets: ["latin"], variable: "--kp-display" });
const sans = Instrument_Sans({ subsets: ["latin"], variable: "--kp-sans" });

export const metadata: Metadata = {
  title: "O Kosong: sample café website",
  description: "A sample website for a made-up kopitiam in Ipoh: a cinematic photo hero, a menu that shows each dish as you point at it, and a roast you scroll through.",
  alternates: { canonical: "/websites/cafe" },
  // A made-up business: keep it out of search results.
  robots: { index: false },
};

export const viewport: Viewport = { themeColor: "#0a1610" };

const IMG = "/websites/cafe";

type Item = { name: string; note: string; price: string; photo: string };

const drinks: Item[] = [
  { name: "Kopi", note: "with condensed milk", price: "2.80", photo: "kopi-susu" },
  { name: "Kopi O", note: "black, sweetened", price: "2.50", photo: "kopi" },
  { name: "Kopi C", note: "with evaporated milk", price: "3.20", photo: "kopi-c" },
  { name: "Kopi tarik", note: "pulled until it froths", price: "3.50", photo: "tarik" },
  { name: "Teh", note: "tea with condensed milk", price: "2.80", photo: "teh" },
  { name: "Teh C", note: "tea with evaporated milk", price: "3.20", photo: "teh-c" },
  { name: "Cham", note: "coffee and tea, half and half", price: "3.10", photo: "cham" },
  { name: "Peng", note: "any of the above over ice", price: "+ 0.50", photo: "peng" },
];

const food: Item[] = [
  { name: "Roti bakar", note: "charcoal toast, kaya, cold butter", price: "4.50", photo: "roti" },
  { name: "Roti kukus", note: "the same, steamed soft", price: "4.50", photo: "roti-kukus" },
  { name: "Telur separuh masak", note: "two eggs, six minutes, soy and pepper", price: "3.80", photo: "telur" },
  { name: "Nasi lemak bungkus", note: "from Kak Yam next door, until it runs out", price: "3.50", photo: "nasi-lemak" },
  { name: "Kuih hari ini", note: "ask what came in this morning", price: "1.50", photo: "kuih" },
];

const photos = [...drinks, ...food].map((item) => ({ id: item.photo, src: `${IMG}/${item.photo}.webp` }));

const statement =
  "Since 1958 the order has been called across this floor the same way. Kopi comes with condensed milk. O means none. C means evaporated. Kosong, no sugar. Peng, over ice. The beans are still roasted in the back room, the toast still goes over charcoal, and the eggs still come out at six minutes.";

const calls = ["Kopi O satu", "Teh C peng dua", "Roti bakar, kaya lebih", "Cham kaw", "Telur separuh masak", "Kopi kurang manis"];

function Ring({ className }: { className?: string }) {
  return (
    <svg className={`kp-o${className ? ` ${className}` : ""}`} viewBox="0 0 40 40" aria-hidden="true">
      <circle cx="20" cy="20" r="16" />
      <circle cx="20" cy="20" r="9" />
    </svg>
  );
}

function MenuList({ title, english, items }: { title: string; english: string; items: Item[] }) {
  return (
    <Reveal className="kp-menu-col" margin="0px 0px -8% 0px">
      <h3>
        {title} <span>{english}</span>
      </h3>
      <ul>
        {items.map((item, i) => (
          <li key={item.name} data-photo={item.photo} style={{ "--r": i } as CSSProperties}>
            <Photo src={`${IMG}/${item.photo}.webp`} alt="" width={760} height={760} className="kp-menu-thumb" />
            <span className="kp-menu-name">
              {item.name}
              <small>{item.note}</small>
            </span>
            <span className="kp-menu-price">{item.price}</span>
          </li>
        ))}
      </ul>
    </Reveal>
  );
}

export default function CafePage() {
  return (
    <div className={`kopi ${display.variable} ${sans.variable}`}>
      <SampleChip name="O Kosong" />
      <Anchors />
      <a className="kp-skip" href="#menu">
        Skip to the menu
      </a>

      {/* Twice the height of the screen: the hero stays put while the rest of the page slides up over it. */}
      <ScrollScene className="kp-top" range="contain" smooth={0.14}>
        <header className="kp-hero">
          <div className="kp-hero-media">
            <div className="kp-hero-zoom">
              <picture>
                <source media="(max-aspect-ratio: 5/6)" srcSet={`${IMG}/hero-tall.webp`} />
                <img
                  src={`${IMG}/hero.webp`}
                  alt="A cup of kopi steaming on a marble table as the morning sun comes through the shop doors"
                  width={1536}
                  height={1024}
                  fetchPriority="high"
                  decoding="async"
                />
              </picture>
            </div>
          </div>

          <nav className="kp-bar" aria-label="O Kosong">
            <a className="kp-brand" href="#top" aria-label="O Kosong, back to the top">
              <Ring />
            </a>
            <ul>
              <li><a href="#menu">Menu</a></li>
              <li><a href="#sangai">Roast</a></li>
              <li><a href="#kedai">Visit</a></li>
            </ul>
            <OpenNow />
          </nav>

          <div className="kp-hero-foot">
            <div className="kp-hero-line">
              <p>A kopitiam on the same Ipoh corner since 1958. Kopi roasted in the back room, toast over charcoal, eggs at six minutes.</p>
              <a className="kp-btn" href="#menu">
                See the menu
              </a>
            </div>
            <h1 className="kp-wordmark" id="top" tabIndex={-1}>
              <Split text="O Kosong" by="char" />
            </h1>
          </div>
        </header>
      </ScrollScene>

      <main className="kp-sheet">
        <section className="kp-intro" aria-label="About O Kosong">
          <ScrollScene as="p" className="kp-statement" style={{ "--n": statement.split(" ").length } as CSSProperties}>
            <Split text={statement} className="kp-lit" />
          </ScrollScene>
          <figure className="kp-intro-side">
            <Reveal className="kp-frame kp-tarik">
              <ScrollScene className="kp-parallax">
                <Photo src={`${IMG}/tarik.webp`} alt="Kopi being pulled in a long stream between two steel mugs" width={1000} height={1500} />
              </ScrollScene>
            </Reveal>
            <figcaption>Kopi tarik: poured from one mug to the other, arm&apos;s length apart, until it froths.</figcaption>
          </figure>
        </section>

        <section id="menu" tabIndex={-1} className="kp-menu kp-layer" aria-labelledby="menu-title">
          <Reveal className="kp-menu-head">
            <h2 id="menu-title" className="kp-title">
              <Split text="Menu" by="char" className="sx-rise" />
            </h2>
            <p>
              Everything is made to order behind the counter. Prices are in ringgit. <span className="kp-point">Point at a dish to see it.</span>
            </p>
          </Reveal>
          <MenuPeek photos={photos}>
            <div className="kp-menu-grid">
              <MenuList title="Minum" english="drinks" items={drinks} />
              <MenuList title="Makan" english="food" items={food} />
            </div>
          </MenuPeek>
        </section>

        <Roast images={[1, 2, 3, 4, 5].map((n) => `${IMG}/roast-${n}.webp`)} />

        <section id="kedai" tabIndex={-1} className="kp-visit kp-layer" aria-labelledby="kedai-title">
          <Reveal className="kp-visit-head">
            <h2 id="kedai-title" className="kp-title">
              <Split text="Singgah dulu" by="char" className="sx-rise" />
            </h2>
            <p>Drop by. The same corner lot, the same marble tables, a new roaster in the back. No bookings: find a stool and call your order.</p>
          </Reveal>

          <Reveal className="kp-frame kp-doors">
            <ScrollScene className="kp-parallax">
              <Photo
                src={`${IMG}/luar.webp`}
                alt="The corner shophouse from the street, its folding doors open onto marble tables in the morning sun"
                width={1536}
                height={1024}
              />
            </ScrollScene>
          </Reveal>

          <div className="kp-visit-body">
            <div>
              <address>
                8 Lorong Cawan, Pekan Lama
                <br />
                30000 Ipoh, Perak
              </address>
              <div className="kp-actions">
                <a className="kp-btn kp-btn-fill" href="#kedai" data-demo="On a real site this opens Google Maps with the shop pinned.">
                  Get directions
                </a>
                <a className="kp-btn" href="#kedai" data-demo="On a real site this opens WhatsApp with your takeaway order filled in.">
                  WhatsApp a takeaway
                </a>
              </div>
            </div>
            <HoursTable />
          </div>
        </section>
      </main>

      <footer className="kp-foot kp-layer">
        <Marquee className="kp-calls">
          {calls.map((call) => (
            <span key={call}>
              {call}
              <Ring />
            </span>
          ))}
        </Marquee>
        <Reveal as="p" className="kp-foot-big" margin="0px 0px -6% 0px">
          <Split text="Jumpa lagi." by="char" className="sx-rise" />
        </Reveal>
        <div className="kp-foot-row">
          <p>O Kosong, 8 Lorong Cawan, Ipoh</p>
          <p>Open 7 am to 6 pm. Closed Tuesdays.</p>
          <p>Cash, DuitNow QR and e-wallets.</p>
        </div>
      </footer>
    </div>
  );
}
