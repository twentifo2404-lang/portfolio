import type { Metadata, Viewport } from "next";
import { Albert_Sans, Fraunces } from "next/font/google";
import { Day } from "@/components/websites/homestay/Day";
import { DayIndex, type Hour } from "@/components/websites/homestay/DayIndex";
import { Enquiry } from "@/components/websites/homestay/Enquiry";
import { Frame } from "@/components/websites/homestay/Frame";
import { Season } from "@/components/websites/homestay/Season";
import { Reveal, ScrollScene } from "@/components/websites/motion";
import { Photo, Split } from "@/components/websites/parts";
import { SampleChip } from "@/components/websites/SampleChip";
import "./homestay.css";

const display = Fraunces({ subsets: ["latin"], style: ["normal", "italic"], axes: ["SOFT", "WONK", "opsz"], variable: "--tb-display" });
const sans = Albert_Sans({ subsets: ["latin"], variable: "--tb-sans" });

export const metadata: Metadata = {
  title: "Tepi Bendang: sample homestay website",
  description: "A sample website for a made-up kampung homestay in Yan, Kedah. Scroll through one whole day at the house, from before dawn to the stars.",
  alternates: { canonical: "/websites/homestay" },
  // A made-up business: keep it out of search results.
  robots: { index: false },
};

export const viewport: Viewport = { themeColor: "#1b1a3a" };

const IMG = "/websites/homestay";

/** The day, in order. Each hour is a part of the page; the list near the top links to them. */
const hours: Hour[] = [
  { href: "#top", time: "5:50 am", iso: "05:50", title: "Subuh, before the sun", photo: `${IMG}/subuh.webp` },
  { href: "#sarapan", time: "7:30 am", iso: "07:30", title: "Breakfast on the anjung", photo: `${IMG}/sarapan.webp` },
  { href: "#rumah", time: "10:00 am", iso: "10:00", title: "A house built in 1962", photo: `${IMG}/rumah.webp` },
  { href: "#luar", time: "1:00 pm", iso: "13:00", title: "An afternoon with nothing in it", photo: `${IMG}/bilik.webp` },
  { href: "#musim", time: "5:00 pm", iso: "17:00", title: "When the fields turn", photo: `${IMG}/basikal.webp`, look: "gold" },
  { href: "#senja", time: "7:20 pm", iso: "19:20", title: "Senja", photo: `${IMG}/senja.webp` },
  { href: "#malam", time: "11:00 pm", iso: "23:00", title: "Stay the night", photo: `${IMG}/malam.webp` },
];

const breakfast = [
  "Nasi lemak bungkus, one each, sambal on the side",
  "Kuih of the morning, usually seri muka or kuih lapis",
  "Kopi kampung or teh o, in a flask that stays hot till ten",
  "Fruit from the garden, when the trees allow",
];

const facts = [
  { term: "Sleeps", detail: "Eight, in three bedrooms: two queen beds and four singles" },
  { term: "Cooling", detail: "Air-conditioning in every bedroom, ceiling fans and a cross-breeze in the hall" },
  { term: "Bathrooms", detail: "Two, both with hot showers" },
  { term: "Kitchen", detail: "Gas stove, fridge, rice cooker, and plates for ten" },
  { term: "Wi-Fi", detail: "Fibre, 100 Mbps" },
  { term: "Parking", detail: "Three cars, in the shade of the rambutan tree" },
];

const outings = [
  { minutes: "0", by: "at the door", name: "Four bicycles under the house", text: "The bunds between the fields are flat and run for kilometres. Go before four, when the light turns." },
  { minutes: "10", by: "by car", name: "Pantai Murni", text: "Ikan bakar stalls along the waterfront, and the best seat for sunset if you leave the house." },
  { minutes: "15", by: "by car", name: "Titi Hayun", text: "Cold rock pools at the foot of Gunung Jerai, in the shade all afternoon." },
  { minutes: "25", by: "by car", name: "Gunung Jerai", text: "A road to the top, 1,217 metres up. On a clear day you can see Langkawi." },
];

/** The hour a part of the day starts, set small above its heading. */
function Marker({ iso, children }: { iso: string; children: string }) {
  return (
    <p className="tb-time">
      <time dateTime={iso}>{children}</time>
    </p>
  );
}

/** A heading whose words rise into place the first time it is scrolled to. */
function Heading({ id, text }: { id: string; text: string }) {
  return (
    <Reveal as="h2" id={id} className="tb-h2">
      <Split text={text} className="sx-rise" />
    </Reveal>
  );
}

export default function HomestayPage() {
  return (
    <Day className={`bendang ${display.variable} ${sans.variable}`}>
      <SampleChip name="Tepi Bendang" />
      <a className="tb-skip" href="#sarapan">
        Skip to the day
      </a>

      <header className="tb-hero" data-time="350">
        <div className="tb-hero-photo">
          <Photo
            src={`${IMG}/subuh.webp`}
            alt="Mist over flooded paddy fields before sunrise, Gunung Jerai behind, and the timber house among coconut palms"
            width={1536}
            height={1024}
            eager
          />
          <span className="tb-mist" aria-hidden="true" />
        </div>

        <nav className="tb-nav" aria-label="Tepi Bendang">
          <a className="tb-mark" href="#top" aria-label="Tepi Bendang, top of the page">
            <svg viewBox="0 0 44 32" aria-hidden="true">
              <path d="M3 17 22 4l19 13" />
              <path d="M9 15v9h26v-9M13 24v5M22 24v5M31 24v5" />
            </svg>
          </a>
          <ul>
            <li>
              <a href="#rumah">The house</a>
            </li>
            <li>
              <a href="#musim">When to come</a>
            </li>
            <li>
              <a href="#tempah">Rates</a>
            </li>
          </ul>
        </nav>

        <div className="tb-hero-body">
          <Marker iso="05:50">5:50 am</Marker>
          <h1 id="top" className="tb-title">
            <Split text="Tepi Bendang" by="char" />
          </h1>
          <p className="tb-lede">
            A timber kampung house from 1962, at the edge of the paddy fields in Yan, Kedah. The whole house is yours: three bedrooms, eight people and one very
            slow day.
          </p>
          <div className="tb-hero-actions">
            <a className="tb-btn" href="#tempah">
              Check dates
            </a>
            <p>From RM 380 a night for the whole house</p>
          </div>
        </div>
      </header>

      <main>
        <section className="tb-moment tb-fajar" aria-labelledby="tb-h-hari">
          <div className="tb-wrap">
            <div className="tb-lead">
              <Heading id="tb-h-hari" text="One day here, hour by hour" />
              <p>The house keeps kampung time, and so does this page. Scroll, and the light moves from before dawn to the stars.</p>
            </div>
            <DayIndex hours={hours} />
          </div>
        </section>

        <section id="sarapan" className="tb-moment tb-pagi" data-time="450" aria-labelledby="tb-h-sarapan">
          <div className="tb-wrap tb-pair">
            <div className="tb-copy">
              <Marker iso="07:30">7:30 am</Marker>
              <Heading id="tb-h-sarapan" text="Breakfast on the anjung" />
              <p>
                Kak Ton from two houses down brings breakfast at half past seven, every morning of your stay. You eat it on the anjung, the front veranda, while
                the mist is still lifting off the fields.
              </p>
              <ul className="tb-list">
                {breakfast.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </div>
            <Frame
              src={`${IMG}/sarapan.webp`}
              alt="Breakfast on a woven mat on the veranda: nasi lemak in banana leaf, a plate of kuih and two enamel mugs of kopi, with the paddy fields beyond the railing"
              caption="The anjung at 7:40. The kuih changes every morning."
            />
          </div>
        </section>

        <section id="rumah" className="tb-moment tb-siang" data-time="600" aria-labelledby="tb-h-rumah">
          <div className="tb-wrap">
            <div className="tb-lead">
              <div>
                <Marker iso="10:00">10:00 am</Marker>
                <Heading id="tb-h-rumah" text="A house built in 1962" />
              </div>
              <p>
                Tok Wan built it from cengal and meranti, on stilts, with a roof steep enough for the monsoon. We restored it in 2022: the same timber and the same
                carved fascia boards, with new wiring, plumbing and beds. You rent all of it, and nobody else is on the land.
              </p>
            </div>
            <Frame
              shape="wide"
              src={`${IMG}/rumah.webp`}
              alt="The house from the front in mid-morning sun: dark timber walls on stilts, a terracotta roof, white louvred shutters and a bicycle against the stairs"
              caption="Cengal posts, a zinc roof, and the fascia boards Tok Wan carved by hand."
            />
            <dl className="tb-facts">
              {facts.map((fact) => (
                <div key={fact.term}>
                  <dt>{fact.term}</dt>
                  <dd>{fact.detail}</dd>
                </div>
              ))}
            </dl>
          </div>
        </section>

        <section id="luar" className="tb-moment tb-tengah" data-time="780" aria-labelledby="tb-h-luar">
          <div className="tb-wrap tb-pair tb-pair-flip">
            <Frame
              src={`${IMG}/bilik.webp`}
              alt="The front bedroom: timber walls, a bed under a white mosquito net with a batik bedspread, and louvred shutters open onto green paddy and the mountain"
              caption="The front bedroom at one o'clock, shutters open to the fields."
            />
            <div className="tb-copy">
              <Marker iso="13:00">1:00 pm</Marker>
              <Heading id="tb-h-luar" text="An afternoon with nothing in it" />
              <p>
                The best thing to do here is very little: the shutters open, the fan on, a nap under the kelambu while the heat passes. When that wears off,
                everything else is close.
              </p>
              <ul className="tb-outings">
                {outings.map((outing) => (
                  <li key={outing.name}>
                    <p className="tb-mins">
                      {outing.minutes}
                      <span>
                        min <small>{outing.by}</small>
                      </span>
                    </p>
                    <div>
                      <h3>{outing.name}</h3>
                      <p>{outing.text}</p>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        <section id="musim" className="tb-moment tb-petang" data-time="1020" aria-labelledby="tb-h-musim">
          <div className="tb-wrap">
            <div className="tb-lead">
              <div>
                <Marker iso="17:00">5:00 pm</Marker>
                <Heading id="tb-h-musim" text="When the fields turn" />
              </div>
              <p>
                Kedah plants twice a year, so the view changes every few weeks. This is the path behind the house. Pick a month to see what you would cycle
                through.
              </p>
            </div>
            <Season photo={`${IMG}/basikal.webp`} />
          </div>
        </section>

        <section id="senja" className="tb-moment tb-senja" data-time="1160" aria-labelledby="tb-h-senja">
          <div className="tb-wrap">
            <div className="tb-lead">
              <div>
                <Marker iso="19:20">7:20 pm</Marker>
                <Heading id="tb-h-senja" text="Senja" />
              </div>
              <p>
                At twenty past seven the sun drops into the Straits of Malacca, and the azan carries across the fields from three suraus at once. Light the
                barbecue pit: we leave charcoal and a grill, and the night market in Yan sells the fish already marinated.
              </p>
            </div>
          </div>

          {/* One tall block with a photo pinned inside it: scrolling through it turns the sunset into night. */}
          <div className="tb-dusk-wrap" data-time="1162">
            {/* The clock lingers near sunset while the first photo holds, then runs on as it gives way to the night. */}
            <span className="tb-dusk-mark" data-time="1185" style={{ top: "34%" }} aria-hidden="true" />
            <span className="tb-dusk-mark" data-time="1350" style={{ top: "62%" }} aria-hidden="true" />
            <ScrollScene className="tb-dusk" range="contain" smooth={0.1}>
              <div className="tb-dusk-pin">
                <figure className="tb-dusk-frame">
                  <Photo
                    className="tb-dusk-day"
                    src={`${IMG}/senja.webp`}
                    alt="An orange and magenta sunset over the paddy fields, seen from two rattan chairs on the veranda"
                    width={1536}
                    height={1024}
                  />
                  <Photo
                    className="tb-dusk-night"
                    src={`${IMG}/malam.webp`}
                    alt="The house a few hours later, lamplight in its windows, under the Milky Way, with fireflies over the dark paddy"
                    width={1536}
                    height={1024}
                  />
                  <figcaption>
                    <span className="tb-dusk-cap-day">From the anjung, as the sun goes into the sea.</span>
                    <span className="tb-dusk-cap-night">The same evening from the lawn, once the lamps are lit.</span>
                  </figcaption>
                </figure>
              </div>
            </ScrollScene>
            <span className="tb-dusk-mark" data-time="1375" style={{ top: "100%" }} aria-hidden="true" />
          </div>
        </section>

        <section id="malam" className="tb-moment tb-malam" data-time="1380" aria-labelledby="tb-h-malam">
          <div className="tb-wrap tb-pair tb-pair-even">
            <div className="tb-copy">
              <Marker iso="23:00">11:00 pm</Marker>
              <Heading id="tb-h-malam" text="Stay the night" />
              <p>
                By eleven the only lights are yours, the stars, and the kelip-kelip over the paddy. Two nights is the minimum, because one is never enough to slow
                down.
              </p>
              <dl className="tb-rates">
                <div>
                  <dt>Sunday to Thursday</dt>
                  <dd>
                    RM 380 <span>a night</span>
                  </dd>
                </div>
                <div>
                  <dt>Fridays, Saturdays and school holidays</dt>
                  <dd>
                    RM 480 <span>a night</span>
                  </dd>
                </div>
              </dl>
              <p className="tb-rates-note">The whole house, up to eight people, breakfast included.</p>
            </div>
            <div id="tempah" className="tb-ask-wrap">
              <Enquiry />
            </div>
          </div>
        </section>
      </main>

      <footer className="tb-foot tb-moment">
        <p className="tb-goodnight">Selamat malam.</p>
        <div className="tb-foot-row">
          <p>Tepi Bendang, Kampung Alor Senja, 06900 Yan, Kedah</p>
          <p>Check-in from 3 pm, check-out by noon</p>
          <p>
            <a href="#tempah" data-demo="On a real site this opens an email to the owner at hello@tepibendang.example.">
              hello@tepibendang.example
            </a>
          </p>
        </div>
      </footer>
    </Day>
  );
}
