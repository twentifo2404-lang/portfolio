import type { Metadata, Viewport } from "next";
import { Bricolage_Grotesque, Geist, Geist_Mono } from "next/font/google";
import { profile } from "@/content/portfolio";
import { siteUrl } from "@/lib/site";
import "./globals.css";

const geistSans = Geist({ variable: "--font-geist-sans", subsets: ["latin"] });
const geistMono = Geist_Mono({ variable: "--font-geist-mono", subsets: ["latin"] });
const display = Bricolage_Grotesque({ variable: "--font-display", subsets: ["latin"], weight: ["700", "800"] });

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: `${profile.name}: ${profile.role}`,
  authors: [{ name: profile.name, url: siteUrl }],
  description: profile.tagline,
  openGraph: {
    title: `${profile.name}: portfolio`,
    description: profile.tagline,
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: `${profile.name}: portfolio`,
    description: profile.tagline,
  },
};

export const viewport: Viewport = {
  themeColor: "#3b2c85",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    // The home page glides to its sections. This tells Next.js to jump, not glide, when the page itself changes.
    <html lang="en" data-scroll-behavior="smooth" className={`${geistSans.variable} ${geistMono.variable} ${display.variable} h-full antialiased`}>
      <body className="h-full overflow-hidden">{children}</body>
    </html>
  );
}
