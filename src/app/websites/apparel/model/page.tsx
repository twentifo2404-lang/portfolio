import type { Metadata, Viewport } from "next";
import { BagDock } from "@/components/websites/apparel/Bag";
import { FIT, HOME, looks, ticker } from "@/components/websites/apparel/drop07";
import { FitCheck } from "@/components/websites/apparel/FitCheck";
import { Bar, Foot } from "@/components/websites/apparel/Frame";
import { Reveal } from "@/components/websites/motion";
import { Marquee } from "@/components/websites/parts";
import { SampleChip } from "@/components/websites/SampleChip";
import { display } from "../fonts";
import "../apparel.css";

export const metadata: Metadata = {
  title: "Fit check at Senget: sample clothing label website",
  description: "One model, four ways to wear the drop: slide across the photograph to change what he has on. A page of a sample website for a made-up streetwear label.",
  alternates: { canonical: FIT },
  // A made-up business: keep it out of search results.
  robots: { index: false },
};

export const viewport: Viewport = { themeColor: "#c9c8c5" };

const model = { name: "Danial", fit: "Danial is 176 cm tall. He wears L in the tees and M in the shorts." };

const shop = [
  { href: `${HOME}#drop`, label: "Shop Drop 07" },
  { href: `${HOME}#lookbook`, label: "See the lookbook" },
];

export default function FitPage() {
  return (
    <div className={`senget ${display.variable}`}>
      <SampleChip name="Senget" />
      <a className="sg-skip" href="#fit">
        Skip to the model
      </a>
      <BagDock shop={{ href: `${HOME}#drop`, label: "Drop 07 is on the home page." }} />

      <header className="sg-top" id="top">
        <Bar here="fit" />
      </header>

      <main>
        <section id="fit" className="sg-fit" aria-labelledby="sg-fit-title">
          <Reveal className="sg-fit-head" margin="0px">
            <h1 id="sg-fit-title" className="sg-h2">
              Fit check
            </h1>
            <p>One model, four ways to wear Drop 07. Slide to change what he has on.</p>
          </Reveal>
          <FitCheck looks={looks} model={model} shop={shop} />
        </section>
      </main>

      <Marquee className="sg-ticker">
        {ticker.map((line) => (
          <span key={line}>{line}</span>
        ))}
      </Marquee>
      <Foot />
    </div>
  );
}
