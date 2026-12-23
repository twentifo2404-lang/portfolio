import type { Metadata, Viewport } from "next";
import Link from "next/link";
import Desktop from "@/components/os/Desktop";
import { PlainPortfolio } from "@/components/PlainPortfolio";
import { profile } from "@/content/portfolio";

export const metadata: Metadata = {
  title: `${profile.name}: AimanOS, the desktop version`,
  // Same content as the home page in a different shape, so search engines are pointed at the home page.
  alternates: { canonical: "/" },
};

export const viewport: Viewport = {
  themeColor: "#3b2c85",
};

export default function DesktopPage() {
  return (
    <>
      <Link className="skip-link" href="/">
        Skip the desktop: go to the portfolio
      </Link>
      {/* The real content, server-rendered, for screen readers. The desktop draws over it. */}
      <div className="sr-only">
        <PlainPortfolio />
      </div>
      <Desktop />
    </>
  );
}
