import { education, email, profile, projects, socials, stack } from "@/content/portfolio";

/**
 * Absolute site URL, baked into the static build (canonical links, sitemap, share images).
 * Set SITE_URL when building for Cloudflare; on Vercel the production domain is used; locally the dev server.
 */
export const siteUrl = (
  process.env.SITE_URL ??
  (process.env.VERCEL_PROJECT_PRODUCTION_URL
    ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
    : "http://localhost:3000")
).replace(/\/$/, "");

export const PLAIN_PATH = "/plain";

/** schema.org structured data, so search engines know this page is about a person and their work. */
export function personJsonLd() {
  const data = {
    "@context": "https://schema.org",
    "@type": "ProfilePage",
    url: siteUrl,
    mainEntity: {
      "@type": "Person",
      name: profile.name,
      alternateName: profile.handle,
      jobTitle: "Full-stack developer",
      description: profile.tagline,
      url: siteUrl,
      image: `${siteUrl}${profile.photo}`,
      email: `mailto:${email}`,
      address: { "@type": "PostalAddress", addressCountry: "MY" },
      // Profiles only: a link that opens a chat is not one.
      sameAs: socials.filter((s) => s.href.startsWith("http") && s.label !== "WhatsApp").map((s) => s.href),
      alumniOf: education.map((e) => ({ "@type": "EducationalOrganization", name: e.org })),
      knowsAbout: stack,
      knowsLanguage: profile.languages.map((l) => l.replace(/\s*\(.*\)/, "")),
      owns: projects
        .filter((p) => p.url)
        .map((p) => ({ "@type": "CreativeWork", name: p.name, description: p.tagline, url: p.url })),
    },
  };
  // Escape "<" so no string in the data can close the script tag.
  return JSON.stringify(data).replace(/</g, "\\u003c");
}
