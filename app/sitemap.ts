import type { MetadataRoute } from "next";
import { getIndex } from "@/lib/content/store";
import { absoluteUrl } from "@/lib/seo";

export default function sitemap(): MetadataRoute.Sitemap {
  const index = getIndex();
  const lastModified = new Date(index.manifest.builtAt);

  const fixed: MetadataRoute.Sitemap = [
    { url: absoluteUrl("/"), lastModified, changeFrequency: "weekly", priority: 1 },
    { url: absoluteUrl("/docs"), lastModified, changeFrequency: "weekly", priority: 0.9 },
    { url: absoluteUrl("/tutorials"), lastModified, changeFrequency: "weekly", priority: 0.9 },
    { url: absoluteUrl("/examples"), lastModified, changeFrequency: "weekly", priority: 0.8 },
    { url: absoluteUrl("/playground"), lastModified, changeFrequency: "monthly", priority: 0.8 },
  ];

  return [
    ...fixed,
    ...index.docs
      .filter((d) => d.slug !== "")
      .map((d) => ({ url: absoluteUrl(`/docs/${d.slug}`), lastModified, changeFrequency: "monthly" as const, priority: 0.7 })),
    ...index.tutorials.map((t) => ({
      url: absoluteUrl(`/tutorials/${t.slug}`),
      lastModified,
      changeFrequency: "monthly" as const,
      priority: 0.7,
    })),
    ...index.examples.map((e) => ({
      url: absoluteUrl(`/examples/${e.slug}`),
      lastModified,
      changeFrequency: "monthly" as const,
      priority: 0.6,
    })),
  ];
}
