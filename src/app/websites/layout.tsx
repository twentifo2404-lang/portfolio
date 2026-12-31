import type { Metadata } from "next";
import { NextSample } from "@/components/websites/NextSample";
import { PageMove } from "@/components/websites/PageMove";
import { profile } from "@/content/portfolio";
import "./websites.css";

// What a shared link says, for the list and every sample. In Malay, for the business owners these links are sent to.
// The picture beside it is opengraph-image.jpg, drawn by scripts/websites-card.
const share = {
  title: `Website untuk bisnes anda: ${profile.name}`,
  description: "Tengok 9 contoh website untuk kafe, dobi, kedai baju, salon, klinik gigi dan lain-lain. Semua direka dari kosong.",
};

export const metadata: Metadata = {
  openGraph: { ...share, type: "website", locale: "ms_MY" },
  twitter: { ...share, card: "summary_large_image" },
};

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
