import type { Metadata, Viewport } from "next";
import { ViewTransition } from "react";
import { Showcase } from "@/components/Showcase";
import { personJsonLd } from "@/lib/site";

export const metadata: Metadata = {
  alternates: { canonical: "/" },
};

export const viewport: Viewport = {
  // The page's own colour, so a phone's browser bar reads as part of it.
  themeColor: "#080b16",
};

export default function Home() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: personJsonLd() }} />
      {/* When a sample is opened from here, this page is held under the sample's growing screen. See "moving between" in globals.css. */}
      <ViewTransition default="none" exit={{ "sample-open": "page-held", default: "none" }}>
        <Showcase />
      </ViewTransition>
    </>
  );
}
