import type { MetadataRoute } from "next";
import { SITE_ORIGIN } from "@/lib/seo";

/**
 * Crawler policy: Google's crawlers may index the site; every other crawler is disallowed.
 * robots.txt is honoured by well-behaved bots only; proxy.ts refuses known non-Google crawlers too.
 */
export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      { userAgent: ["Googlebot", "Googlebot-Image"], allow: "/" },
      { userAgent: "*", disallow: "/" },
    ],
    sitemap: `${SITE_ORIGIN}/sitemap.xml`,
  };
}
