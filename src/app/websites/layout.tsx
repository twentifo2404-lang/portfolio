import { NextSample } from "@/components/websites/NextSample";
import { PageMove } from "@/components/websites/PageMove";
import "./websites.css";

/**
 * Everything under /websites scrolls the document, unlike the portfolio's locked desktop. See websites.css.
 * Each sample is followed by the next one on the list. That panel belongs to its page for a move between pages: it is
 * left with the page, and its screen is what grows into the next sample.
 */
export default function WebsitesLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="sx-doc">
      <PageMove>
        {children}
        <NextSample />
      </PageMove>
    </div>
  );
}
