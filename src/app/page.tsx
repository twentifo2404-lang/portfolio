import type { Metadata } from "next";
import Desktop from "@/components/os/Desktop";
import { PlainPortfolio } from "@/components/PlainPortfolio";
import { personJsonLd, PLAIN_PATH } from "@/lib/site";

export const metadata: Metadata = {
  alternates: { canonical: "/" },
};

export default function Home() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: personJsonLd() }} />
      <a className="skip-link" href={PLAIN_PATH}>
        Skip the desktop: read the plain version
      </a>
      {/* The real content, server-rendered, for search engines and screen readers. The desktop draws over it. */}
      <div className="sr-only">
        <PlainPortfolio />
      </div>
      <Desktop />
    </>
  );
}
