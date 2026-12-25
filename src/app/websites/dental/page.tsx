import type { Metadata, Viewport } from "next";
import { Geologica } from "next/font/google";
import type { CSSProperties } from "react";
import { FirstVisit, type Step } from "@/components/websites/dental/FirstVisit";
import { photos, type PhotoName } from "@/components/websites/dental/photos";
import { ToothChart } from "@/components/websites/dental/ToothChart";
import { Clinic, HoursTable, OpenNow, PainSwitch, WalkIn } from "@/components/websites/dental/Urgency";
import { Reveal, ScrollScene } from "@/components/websites/motion";
import { Photo, Split } from "@/components/websites/parts";
import { SampleChip } from "@/components/websites/SampleChip";
import "./dental.css";

// One family for everything. Its sharpness axis is left at zero, where the corners of the letters are a little soft.
const font = Geologica({ subsets: ["latin"], variable: "--gr-font" });

export const metadata: Metadata = {
  title: "Geraham: sample dental clinic website",
  description:
    "A sample website for a made-up family dental clinic in Subang Jaya. Point at the tooth that hurts and see what it usually is and what it costs, before you call.",
  alternates: { canonical: "/websites/dental" },
  // A made-up business: keep it out of search results.
  robots: { index: false },
};

export const viewport: Viewport = { themeColor: "#c5eadb" };

const steps: Step[] = [
  {
    at: 0,
    name: "Daftar",
    gloss: "Check in",
    text: "Your IC, two questions, done. No clipboard.",
    shot: "desk",
    alt: "The receptionist, in a dark green uniform and tudung, greeting a patient across the front desk",
    tall: "66% 50%",
    wide: "78% 38%",
  },
  {
    at: 5,
    name: "X-ray",
    gloss: "Every tooth at once",
    text: "You stand still, the machine goes round your head, and it is over in twelve seconds.",
    shot: "xray",
    alt: "An X-ray of a full set of teeth on a wall screen, a dentist's pen pointing at a lower back tooth",
    tall: "84% 50%",
    wide: "82% 60%",
  },
  {
    at: 12,
    name: "Tengok",
    gloss: "A look, on the screen",
    text: "A camera the size of a pen goes round your mouth, and the picture is on the screen in front of you. You see what we see.",
    shot: "camera",
    alt: "A chairside screen showing one back tooth close up, the pen-sized camera held in front of it",
    tall: "57% 50%",
    wide: "76% 30%",
  },
  {
    at: 20,
    name: "Cuci",
    gloss: "Scale and polish",
    text: "Tartar off, then a polish. Every mirror and probe comes out of a sealed pouch, and the pouch is opened in front of you.",
    shot: "pouches",
    alt: "A drawer of sealed clear pouches, each holding one dental mirror and one probe",
    tall: "30% 50%",
    wide: "40% 60%",
  },
  {
    at: 35,
    name: "Pelan",
    gloss: "A plan, on paper",
    text: "A price beside every line. Take it home and think.",
    shot: "plan",
    alt: "A one-page treatment plan on a desk, five lines with a price against each, and a green pen",
    tall: "70% 50%",
    wide: "50% 70%",
  },
];

const fees = [
  { name: "Check-up with X-ray", what: "Every tooth looked at, and a written plan", price: "90", visits: "1 visit" },
  { name: "Scale and polish", what: "Twice a year is enough for most people", price: "120 to 180", visits: "1 visit" },
  { name: "Tooth-coloured filling", what: "Priced by how many sides of the tooth it covers", price: "120 to 280", visits: "1 visit" },
  { name: "Extraction", what: "A tooth that comes out in one piece", price: "100 to 300", visits: "1 visit" },
  { name: "Wisdom tooth surgery", what: "A gigi bongsu lying under the gum, stitches included", price: "700 to 1,400", visits: "1 visit and a review" },
  { name: "Root canal", what: "Front teeth at the low end, molars at the high end", price: "600 to 1,900", visits: "2 or 3 visits" },
  { name: "Crown", what: "Made to fit, in porcelain or zirconia", price: "1,400 to 2,200", visits: "2 visits" },
  { name: "Braces", what: "Both jaws, with the retainers at the end", price: "5,500 to 8,500", visits: "Monthly, 18 months" },
];

const dentists: { shot: PhotoName; name: string; does: string; years: number; days: string; alt: string }[] = [
  {
    shot: "dr-1",
    name: "Dr Huda",
    does: "Children, check-ups, and people who have put this off for years",
    years: 14,
    days: "Monday to Thursday, Saturday mornings",
    alt: "Dr Huda, a woman in a cream tudung and dark green scrubs, smiling",
  },
  {
    shot: "dr-2",
    name: "Dr Wei Jian",
    does: "Root canals and crowns",
    years: 9,
    days: "Tuesday to Saturday",
    alt: "Dr Wei Jian, a man with round glasses and dark green scrubs, smiling slightly",
  },
  {
    shot: "dr-3",
    name: "Dr Kavitha",
    does: "Braces, and wisdom teeth that will not behave",
    years: 21,
    days: "Monday, Wednesday, Friday, Sunday",
    alt: "Dr Kavitha, a woman with her dark hair tied back and dark green scrubs, smiling broadly",
  },
];

export default function DentalPage() {
  return (
    <Clinic className={`geraham ${font.variable}`}>
      <SampleChip name="Geraham" />
      <a className="gr-skip" href="#chart">
        Skip to the tooth chart
      </a>

      <header className="gr-bar">
        <a className="gr-mark" href="#top" aria-label="Geraham dental clinic, top of the page">
          Geraham
        </a>
        <nav aria-label="Geraham">
          <a href="#top">Tooth chart</a>
          <a href="#first-visit">First visit</a>
          <a href="#fees">Fees</a>
          <a href="#dentists">Dentists</a>
          <a href="#visit">Find us</a>
        </nav>
        <PainSwitch />
        <a className="gr-btn gr-btn-small" href="#visit" data-demo="On a real site this opens the booking form.">
          Book<span> a visit</span>
        </a>
      </header>

      <main>
        <section className="gr-hero" id="top" aria-labelledby="gr-title">
          <Reveal className="gr-calm" margin="0px">
            <h1 id="gr-title" className="gr-h1">
              <Split text="Harga dulu, baru buka mulut." className="sx-rise" />
            </h1>
            <div className="gr-calm-foot">
              <p className="gr-lede">
                Price first, then open wide. Point at the tooth that hurts and see what it is likely to be, and to cost.
              </p>
              <OpenNow />
            </div>
          </Reveal>

          <div className="gr-when">
            <h2 className="sx-sr">Walk in now</h2>
            <WalkIn />
            <a className="gr-btn gr-btn-big" href="#visit" data-demo="On a real site this dials the clinic's front desk.">
              Call the clinic now
            </a>
          </div>

          <ToothChart />

          <section className="gr-until" aria-labelledby="gr-until-title">
            <h2 id="gr-until-title">Sementara tunggu.</h2>
            <p>Until you get here, three things.</p>
            <ol>
              <li>
                <strong>Rinse with warm salt water.</strong> Half a teaspoon in a glass, and leave the tooth alone.
              </li>
              <li>
                <strong>Take paracetamol as the pack says.</strong> Never put aspirin on the gum, it burns.
              </li>
              <li>
                <strong>Hold something cold to your cheek.</strong> Ten minutes on, ten minutes off.
              </li>
            </ol>
            <p className="gr-until-note">
              Tooth knocked out? Put it in milk and come within the hour. A swollen face with a fever, or trouble swallowing, needs a hospital emergency department
              instead.
            </p>
          </section>
        </section>

        <ScrollScene as="figure" className="gr-room">
          <div>
            <Photo
              src={photos.room.src}
              alt="A bright treatment room: a pale green dental chair and stool by tall curtained windows, with morning sun across the floor"
              width={photos.room.width}
              height={photos.room.height}
            />
          </div>
          <figcaption>Room 2, a little after nine in the morning</figcaption>
        </ScrollScene>

        <section id="first-visit" className="gr-sec" aria-labelledby="gr-first-title">
          <div className="gr-head">
            <h2 id="gr-first-title" className="gr-h2">
              Lawatan pertama, 40 minit.
            </h2>
            <p>
              A first visit is forty minutes, from the door to a plan on paper. RM 210 to 270 with the clean, RM 90 without. Nothing is drilled or pulled that day
              unless you ask.
            </p>
          </div>
          <FirstVisit steps={steps} ends={40} />
        </section>

        <section id="fees" className="gr-fees" aria-labelledby="gr-fees-title">
          <div className="gr-head">
            <h2 id="gr-fees-title" className="gr-h2">
              Senarai harga.
            </h2>
            <p>The same list is printed at the front desk. A range means it depends on the tooth, and you are told where in the range before we start.</p>
          </div>
          <div className="gr-fees-list">
            <table>
              <caption className="sx-sr">Fees for the eight most common treatments, in ringgit</caption>
              <thead className="sx-sr">
                <tr>
                  <th scope="col">Treatment</th>
                  <th scope="col">Visits</th>
                  <th scope="col">Fee</th>
                </tr>
              </thead>
              <tbody>
                {fees.map((fee) => (
                  <tr key={fee.name}>
                    <th scope="row">
                      {fee.name}
                      <span>{fee.what}</span>
                    </th>
                    <td className="gr-fees-visits">{fee.visits}</td>
                    <td className="gr-fees-price">
                      <span>RM</span> {fee.price}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            <p>
              Braces are paid monthly over the treatment, with no interest. Cards, online banking and cash are fine, and we take most panel cards: bring yours and we
              check it before you sit down.
            </p>
          </div>
        </section>

        <section id="dentists" className="gr-sec" aria-labelledby="gr-people-title">
          <div className="gr-head">
            <h2 id="gr-people-title" className="gr-h2">
              Tiga doktor gigi.
            </h2>
            <p>Three dentists, and you see the same one every time. Ask for whoever you like when you book.</p>
          </div>
          <ul className="gr-people">
            {dentists.map((dentist, i) => (
              <li key={dentist.name}>
                <Reveal className="gr-shot" style={{ "--i": i } as CSSProperties}>
                  <Photo src={photos[dentist.shot].src} alt={dentist.alt} width={photos[dentist.shot].width} height={photos[dentist.shot].height} />
                </Reveal>
                <div>
                  <h3>{dentist.name}</h3>
                  <p>{dentist.does}</p>
                  <dl>
                    <div>
                      <dt>In practice</dt>
                      <dd>{dentist.years} years</dd>
                    </div>
                    <div>
                      <dt>Here</dt>
                      <dd>{dentist.days}</dd>
                    </div>
                  </dl>
                </div>
              </li>
            ))}
          </ul>

          <div className="gr-kids">
            <Reveal className="gr-shot">
              <Photo src={photos.kids.src} alt="A laughing boy in the dental chair giving his dentist a high five" width={photos.kids.width} height={photos.kids.height} />
            </Reveal>
            <div>
              <h3 className="gr-h2">Budak-budak, pagi Sabtu.</h3>
              <p>
                Children are seen on Saturday mornings, 9 am to 1 pm, by Dr Huda. The first visit is a ride in the chair and a count of the teeth, RM 40, and nothing else
                happens unless they say so.
              </p>
            </div>
          </div>
        </section>

        <section id="visit" className="gr-find" aria-labelledby="gr-find-title">
          <ScrollScene as="figure" className="gr-find-photo">
            <Photo
              src={photos.shoplot.src}
              alt="The clinic at dusk: a corner shoplot with a lit white sign reading Geraham, the front desk and three green chairs behind the glass"
              width={photos.shoplot.width}
              height={photos.shoplot.height}
            />
          </ScrollScene>
          <div className="gr-find-words">
            <div>
              <h2 id="gr-find-title" className="gr-h2">
                Buka sampai pukul 9 malam.
              </h2>
              <p>Open until 9 pm from Monday to Friday, so you can come after work. We are the corner lot with the green chairs in the window.</p>
              <div className="gr-actions">
                <a className="gr-btn" href="#visit" data-demo="On a real site this opens WhatsApp with a booking message ready to send.">
                  Book on WhatsApp
                </a>
                <a className="gr-btn gr-btn-line" href="#visit" data-demo="On a real site this opens Google Maps with the clinic pinned.">
                  Get directions
                </a>
              </div>
            </div>
            <dl>
              <div>
                <dt>Clinic</dt>
                <dd>
                  <address>
                    12 Jalan Taring, Taman Kacip
                    <br />
                    47500 Subang Jaya, Selangor
                  </address>
                </dd>
              </div>
              <div>
                <dt>Parking</dt>
                <dd>Two bays at the door are ours. The rest of the row is free after 6 pm and all day Sunday.</dd>
              </div>
              <div>
                <dt>Email</dt>
                <dd>senyum@geraham.example</dd>
              </div>
            </dl>
            <HoursTable />
          </div>
        </section>
      </main>

      <footer className="gr-foot">
        <p>Klinik Pergigian Geraham</p>
        <p>12 Jalan Taring, Subang Jaya</p>
        <a href="#top">Back to the tooth chart</a>
      </footer>
    </Clinic>
  );
}
