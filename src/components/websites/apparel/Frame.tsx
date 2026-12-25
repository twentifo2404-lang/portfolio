import Link from "next/link";
import { FIT, HOME } from "@/components/websites/apparel/drop07";
import { Wordmark } from "@/components/websites/apparel/Wordmark";

/**
 * What every page of the label shares: the bar across the top and the footer.
 * On the home page the sections are further down the same page; from anywhere else they are links back to it.
 */

export function Bar({ here }: { here: "home" | "fit" }) {
  const section = (hash: string, label: string) => (here === "home" ? <a href={hash}>{label}</a> : <Link href={`${HOME}${hash}`}>{label}</Link>);
  return (
    <nav className="sg-bar" aria-label="Senget">
      {here === "home" ? (
        <a className="sg-logo" href="#top" aria-label="Senget, top of the page">
          Senget
        </a>
      ) : (
        <Link className="sg-logo" href={HOME} aria-label="Senget, home">
          Senget
        </Link>
      )}
      <ul>
        <li>{section("#drop", "Drop 07")}</li>
        <li>
          {here === "fit" ? (
            <a href="#fit" aria-current="page">
              Fit check
            </a>
          ) : (
            <Link href={FIT}>Fit check</Link>
          )}
        </li>
        <li>{section("#lookbook", "Lookbook")}</li>
        <li>{section("#kain", "The fabric")}</li>
        <li>{section("#jumpa", "Find us")}</li>
      </ul>
    </nav>
  );
}

export function Foot() {
  return (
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
  );
}
