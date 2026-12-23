import type { Metadata, Viewport } from "next";
import { Showcase } from "@/components/Showcase";
import { personJsonLd } from "@/lib/site";

export const metadata: Metadata = {
  alternates: { canonical: "/" },
};

export const viewport: Viewport = {
  themeColor: "#f4f5f8",
};

export default function Home() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: personJsonLd() }} />
      <Showcase />
    </>
  );
}
