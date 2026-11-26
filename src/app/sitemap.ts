import type { MetadataRoute } from "next";
import { PLAIN_PATH, siteUrl } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: siteUrl, changeFrequency: "monthly", priority: 1 },
    { url: `${siteUrl}${PLAIN_PATH}`, changeFrequency: "monthly", priority: 0.8 },
  ];
}
