import type { Metadata } from "next";
import Link from "next/link";
import { PlainPortfolio } from "@/components/PlainPortfolio";
import { profile } from "@/content/portfolio";
import { personJsonLd } from "@/lib/site";

export const metadata: Metadata = {
  title: `${profile.name}: portfolio (plain version)`,
  description: `${profile.tagline} Projects, experience, education and contact details on one page.`,
  alternates: { canonical: "/plain" },
};

export default function PlainPage() {
  return (
    // The root layout locks the body for the desktop, so this page scrolls in its own container.
    <div className="plain-page">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: personJsonLd() }} />
      <nav className="plain-nav">
        <Link href="/">← Open the AimanOS desktop</Link>
      </nav>
      <main>
        <PlainPortfolio />
      </main>
    </div>
  );
}
