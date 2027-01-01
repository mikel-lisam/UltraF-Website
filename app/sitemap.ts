import type { MetadataRoute } from "next";
import { siteConfig } from "@/lib/config";
import { getIndex } from "@/lib/content/store";

export default function sitemap(): MetadataRoute.Sitemap {
  const base = siteConfig.url.replace(/\/$/, "");
  const index = getIndex();
  const now = new Date(index.manifest.builtAt);
  return [
    { url: `${base}/`, lastModified: now },
    { url: `${base}/docs`, lastModified: now },
    { url: `${base}/tutorials`, lastModified: now },
    { url: `${base}/examples`, lastModified: now },
    ...index.docs.filter((d) => d.slug !== "").map((d) => ({ url: `${base}/docs/${d.slug}`, lastModified: now })),
    ...index.tutorials.map((t) => ({ url: `${base}/tutorials/${t.slug}`, lastModified: now })),
    ...index.examples.map((e) => ({ url: `${base}/examples/${e.slug}`, lastModified: now })),
  ];
}
