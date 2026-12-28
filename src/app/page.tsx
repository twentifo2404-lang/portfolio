import type { Metadata, Viewport } from "next";
import { Cinema } from "@/components/cinema/Cinema";
import { personJsonLd } from "@/lib/site";
import "./cinema.css";

export const metadata: Metadata = {
  alternates: { canonical: "/" },
};

export const viewport: Viewport = {
  // The page's own colour, so a phone's browser bar reads as part of it.
  themeColor: "#080706",
};

export default function Home() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: personJsonLd() }} />
      <Cinema />
    </>
  );
}
