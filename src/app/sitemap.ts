import type { MetadataRoute } from "next";
import { PLAIN_PATH, siteUrl } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: siteUrl, changeFrequency: "monthly", priority: 1 },
    { url: `${siteUrl}${PLAIN_PATH}`, changeFrequency: "monthly", priority: 0.8 },
    // The list of sample websites. The samples themselves are made-up businesses and stay out of search.
    { url: `${siteUrl}/websites`, changeFrequency: "monthly", priority: 0.8 },
  ];
}

// Static export: render this once at build time.
export const dynamic = "force-static";
