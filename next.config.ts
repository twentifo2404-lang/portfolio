import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Build the site as plain files in out/, served by Cloudflare as static assets. No server runs.
  output: "export",
  // Cache Components and Partial Prefetching are server-rendering features; a static export has no server,
  // and Cache Components forbids the `dynamic = "force-static"` config that export needs on route handlers.
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
