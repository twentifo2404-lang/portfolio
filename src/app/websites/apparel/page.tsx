import type { CSSProperties, ReactNode } from "react";
import type { Metadata, Viewport } from "next";
import { Anybody } from "next/font/google";
import { DropAlert, Stops, type Stop } from "@/components/websites/apparel/Alerts";
import { BagDock } from "@/components/websites/apparel/Bag";
import { Countdown } from "@/components/websites/apparel/Countdown";
import { DropGrid, type Product } from "@/components/websites/apparel/Drop";
import { Lookbook, type Frame } from "@/components/websites/apparel/Lookbook";
import { SizeGuide } from "@/components/websites/apparel/SizeGuide";
import { Wordmark } from "@/components/websites/apparel/Wordmark";
import { Reveal, ScrollScene } from "@/components/websites/motion";
import { Marquee, Photo, Split } from "@/components/websites/parts";
import { SampleChip } from "@/components/websites/SampleChip";
import "./apparel.css";

// One variable font does all the display type: its width axis runs from squeezed (50) to stretched (150).
const display = Anybody({ subsets: ["latin"], axes: ["wdth"], variable: "--sg-display" });

export const metadata: Metadata = {
  title: "Senget: sample clothing label website",
  description: "A sample website for a made-up Kuala Lumpur streetwear label. Everything sits a little crooked, on purpose.",
  alternates: { canonical: "/websites/apparel" },
  // A made-up business: keep it out of search results.
  robots: { index: false },
};

export const viewport: Viewport = { themeColor: "#c9c8c5" };

const IMG = "/websites/apparel";

const products: Product[] = [
  { id: "tee-hitam", backdrop: "#c5c3c2", name: "Tee Hitam", note: "Washed black, small mark on the chest.", price: 89, img: `${IMG}/tee-hitam.webp`, alt: "Washed black boxy T-shirt with a small Senget mark on the chest", sizes: ["S", "M", "L", "XL"] },
  { id: "tee-tulang", backdrop: "#bbb9b7", name: "Tee Tulang", note: "Bone white, the name across the back.", price: 89, img: `${IMG}/tee-tulang.webp`, alt: "Bone white boxy T-shirt with SENGET printed crooked across the back", sizes: ["S", "M", "L", "XL"] },
  { id: "tee-awas", backdrop: "#c1c1c1", name: "Tee Awas", note: "Road-sign yellow, bend-ahead graphic.", price: 89, img: `${IMG}/tee-kuning.webp`, alt: "Road-sign yellow boxy T-shirt with a black diamond warning sign on the chest", sizes: ["S", "M", "L", "XL"] },
  { id: "seluar", backdrop: "#cdcdcd", name: "Seluar Tukang", note: "Carpenter shorts in washed grey twill.", price: 129, img: `${IMG}/seluar.webp`, alt: "Baggy grey carpenter shorts with a hammer loop", sizes: ["S", "M", "L", "XL"] },
  { id: "topi", backdrop: "#c9c9c9", name: "Topi Lima", note: "Five-panel cap, yellow woven tag.", price: 59, img: `${IMG}/topi.webp`, alt: "Black five-panel cap with a small yellow tag on the front", sizes: ["One size"] },
  { id: "tote", backdrop: "#c2c2c2", name: "Beg Sikit", note: "Heavy canvas tote, holds a week of laundry.", price: 45, img: `${IMG}/tote.webp`, alt: "Natural canvas tote bag printed with the words Senget sikit", sizes: ["One size"] },
];

const frames: Frame[] = [
  { src: `${IMG}/look-1.webp`, word: "Lorong", note: "A back lane in Pudu, 11 pm. Tee Hitam in L, worn with trousers two sizes up.", alt: "A young man in a washed black boxy tee and baggy grey trousers leans against a yellow roller shutter at night, lit by flash" },
  { src: `${IMG}/look-2.webp`, word: "Bumbung", note: "Top floor of the car park, just before maghrib. Tee Tulang in M over a long sleeve.", alt: "A young woman in a black hijab and an oversized bone white tee stands on a rooftop car park with the city skyline behind her" },
  { src: `${IMG}/look-3.webp`, word: "Mamak", note: "Round three of teh tarik. Tee Awas in L, and a grey sample that did not make the drop.", alt: "Two friends in yellow and grey boxy tees laugh over glasses of teh tarik at a roadside stall at night" },
];

// Each pop-up is paired with the lookbook photo shot at that kind of place: a night stall, a rooftop, a shopfront.
const stops: Stop[] = [
  { after: 0, days: 2, soon: "This weekend", place: "Pasar Malam Lorong Belakang", where: "Chow Kit, Kuala Lumpur", detail: "Stall 14, from 5 pm until the tees run out.", photo: `${IMG}/look-3.webp` },
  { after: 14, days: 1, soon: "In two weeks", place: "Bumbung Bazaar", where: "Rooftop car park, Cheras", detail: "Level 5, from 4 pm. Bring cash for the satay man.", photo: `${IMG}/look-2.webp` },
  { after: 28, days: 2, soon: "In a month", place: "Kedai Sementara", where: "SS15, Subang Jaya", detail: "A two-day shop with the full drop and a printing table.", photo: `${IMG}/look-1.webp` },
];

const ticker = ["Senget sikit, baru cantik", "Drop 07 lands Friday, 9 pm", "300 of each, no restock", "Free shipping over RM 150"];

// Care symbols, drawn as hairlines. Each path has a length of 1 so the stylesheet can draw it in.
const wash = <><path pathLength={1} d="M6 13l4 25h28l4-25" /><path pathLength={1} d="M8 21c4-4 8 4 12 0s8 4 12 0 6-2 8 0" /></>;
const noBleach = <><path pathLength={1} d="M24 8l18 32H6z" /><path pathLength={1} d="M9 9l30 32M39 9L9 41" /></>;
const lineDry = <><path pathLength={1} d="M8 8h32v32H8z" /><path pathLength={1} d="M8 8q16 15 32 0" /></>;
const noTumble = <><path pathLength={1} d="M8 8h32v32H8z" /><path pathLength={1} d="M24 13a11 11 0 1 0 .01 0" /><path pathLength={1} d="M7 7l34 34M41 7L7 41" /></>;
const iron = <><path pathLength={1} d="M6 37h36l-3.5-18.5Q37.5 13 32 13H17" /><path pathLength={1} d="M6 37q3-13 15-13h18.6" /><path pathLength={1} d="M25 31h2" /></>;

const spec: { label: string; value: string; icons?: ReactNode[] }[] = [
  { label: "Fabric", value: "100% cotton (kapas), 280 gsm jersey" },
  { label: "Cut", value: "Boxy, dropped shoulder, ribbed collar" },
  { label: "Wash", value: "30°, inside out", icons: [wash] },
  { label: "Bleach", value: "Never", icons: [noBleach] },
  { label: "Drying", value: "On the line, in the shade. No tumble dryer.", icons: [lineDry, noTumble] },
  { label: "Iron", value: "Cool, and never on the print", icons: [iron] },
  { label: "Made in", value: "Selangor, Malaysia" },
];

export default function ApparelPage() {
  return (
    <div className={`senget ${display.variable}`}>
      <SampleChip name="Senget" />
      <a className="sg-skip" href="#drop">
        Skip to the drop
      </a>
      <BagDock />

      <header className="sg-hero">
        <nav className="sg-bar" aria-label="Senget">
          <a className="sg-logo" href="#top" aria-label="Senget, top of the page">
            Senget
          </a>
          <ul>
            <li><a href="#drop">Drop 07</a></li>
            <li><a href="#lookbook">Lookbook</a></li>
            <li><a href="#kain">The fabric</a></li>
            <li><a href="#jumpa">Find us</a></li>
          </ul>
        </nav>

        {/* Pointing anywhere in this band stands the word up straight; the band itself never moves. */}
        <div className="sg-wmzone">
          <h1 className="sg-hero-wm" id="top">
            <Wordmark label="Senget, streetwear from Kuala Lumpur" rise />
          </h1>
        </div>

        <div className="sg-hero-low">
          <Reveal className="sg-pitch" margin="0px">
            <p className="sg-line">
              <Split text="Senget sikit, baru cantik." className="sx-rise" />
            </p>
            <p className="sg-lede">
              A little crooked looks better. Heavyweight boxy tees from Kuala Lumpur, cut, printed and packed in Cheras, and sold in small numbered drops.
            </p>
            <div className="sg-actions">
              <a className="sg-btn" href="#drop">
                Shop Drop 07
              </a>
              <a className="sg-link" href="#lookbook">
                See the lookbook
              </a>
            </div>
            <Countdown />
          </Reveal>

          <ScrollScene as="figure" className="sg-hero-photo">
            <div className="sg-hero-frame">
              <Photo
                src={`${IMG}/look-4.webp`}
                alt="A skateboarder in a bone white boxy tee pushes past concrete pillars under an elevated rail line, the city skyline behind him"
                width={1536}
                height={1024}
                eager
              />
            </div>
            <figcaption>Bawah LRT, 5 pm. Tee Tulang in L.</figcaption>
          </ScrollScene>
        </div>
      </header>

      <Marquee className="sg-ticker">
        {ticker.map((line) => (
          <span key={line}>{line}</span>
        ))}
      </Marquee>

      <main>
        <section id="drop" className="sg-drop" aria-labelledby="sg-drop-title">
          <Reveal className="sg-head">
            <h2 id="sg-drop-title" className="sg-h2">
              Drop 07
            </h2>
            <p>Six pieces, 300 of each, and no restock. Orders leave Cheras within two working days; shipping is free over RM 150 anywhere in Malaysia.</p>
          </Reveal>
          <DropGrid products={products} />
        </section>

        <Lookbook frames={frames} />

        <section id="kain" className="sg-fabric" aria-labelledby="sg-fabric-title">
          <ScrollScene as="h2" className="sg-big" id="sg-fabric-title" smooth={0.14}>
            <span className="sg-big-row">
              <span className="sg-big-num">280</span> <span className="sg-big-unit">gsm.</span>
            </span>
            <span className="sg-big-row sg-big-wide">Boxy.</span>
            <span className="sg-big-row sg-big-tight">Pre-shrunk.</span>
          </ScrollScene>
          <p className="sg-fabric-lede">
            Most tees are 160 gsm. Ours weigh nearly twice that, so the shoulders hold their shape and the hem does not curl. The cotton is washed before it is
            cut, which means the size you buy is the size you keep.
          </p>

          <div className="sg-fabric-grid">
            <Reveal as="dl" className="sg-spec">
              {spec.map((row, i) => (
                <div key={row.label} style={{ "--i": i } as CSSProperties}>
                  <dt>{row.label}</dt>
                  <dd>{row.value}</dd>
                  {row.icons && (
                    <dd className="sg-spec-icons" aria-hidden="true">
                      {row.icons.map((icon, k) => (
                        <svg key={k} viewBox="0 0 48 48">
                          {icon}
                        </svg>
                      ))}
                    </dd>
                  )}
                </div>
              ))}
            </Reveal>
            <SizeGuide />
          </div>
        </section>

        <section id="jumpa" className="sg-find" aria-labelledby="sg-find-title">
          <div className="sg-find-a">
            <Reveal className="sg-head sg-head-stack">
              <h2 id="sg-find-title" className="sg-h2 sg-h2-small">
                Be first in line
              </h2>
              <p>Drops go live on a Friday at 9 pm and the popular sizes are gone by ten. Leave your email and we will tell you the night before.</p>
            </Reveal>
            <DropAlert />
          </div>
          <div className="sg-find-b">
            <h2 className="sg-h3">Try one on</h2>
            <p className="sg-find-note">We have no shop. On these weekends we have a stall, a rail of every size and a mirror that leans.</p>
            <Stops stops={stops} />
          </div>
        </section>
      </main>

      <footer className="sg-foot">
        <div className="sg-wmzone">
          <p className="sg-foot-wm">
            <Wordmark label="Senget" />
          </p>
        </div>
        <div className="sg-foot-row">
          <p>Senget Supply, Cheras, Kuala Lumpur. Made a little crooked since 2021.</p>
          <ul>
            <li>
              <a href="#top" data-demo="On a real site this opens the label's Instagram page.">
                Instagram
              </a>
            </li>
            <li>
              <a href="#top" data-demo="On a real site this opens a WhatsApp chat about sizing or an order.">
                WhatsApp us
              </a>
            </li>
            <li>
              <a href="#top" data-demo="On a real site this opens the returns page: 14 days, unworn, tags on.">
                Returns
              </a>
            </li>
          </ul>
        </div>
      </footer>
    </div>
  );
}
