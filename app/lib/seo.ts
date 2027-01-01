import type { Metadata } from "next";
import { siteConfig } from "@/lib/config";

/** Absolute site origin without a trailing slash. Set NEXT_PUBLIC_SITE_URL in production. */
export const SITE_ORIGIN = siteConfig.url.replace(/\/$/, "");

export const OG_IMAGE = {
  url: "/opengraph-image.png",
  width: 1200,
  height: 630,
  alt: "UltraF-API: Python web framework with a Rust core",
};

export const SITE_TITLE = "UltraF-API: Python web framework with a Rust core";
export const SITE_DESCRIPTION =
  "UltraF-API is a typed Python web framework with a native Rust runtime. Routing, validation, security, background tasks, databases, and a built-in Studio. v1.0.1, in beta.";

export const SEO_KEYWORDS = [
  "UltraF-API",
  "UltraF",
  "ultraf-api",
  "Python web framework",
  "Python API framework",
  "Rust runtime",
  "typed Python",
  "async Python API",
  "REST API Python",
  "ASGI framework",
  "WSGI framework",
  "Python background tasks",
  "Python API Studio",
  "Nurion Dev Labs",
];

/** Build an absolute URL for a site path. */
export function absoluteUrl(path = "/"): string {
  const clean = path === "/" ? "" : path.replace(/\/$/, "");
  return `${SITE_ORIGIN}${clean || "/"}`;
}

/** Page-level metadata: title, description, canonical URL, Open Graph and Twitter tags. */
export function pageMetadata({
  title,
  description,
  path,
  type = "website",
}: {
  title: string;
  description: string;
  path: string;
  type?: "website" | "article";
}): Metadata {
  const url = absoluteUrl(path);
  const fullTitle = `${title} · ${siteConfig.name}`;
  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: {
      title: fullTitle,
      description,
      url,
      siteName: siteConfig.name,
      locale: "en_US",
      type,
      images: [OG_IMAGE],
    },
    twitter: {
      card: "summary_large_image",
      title: fullTitle,
      description,
      images: [OG_IMAGE.url],
    },
  };
}

/** Serialise JSON-LD safely for an inline script tag. */
export function jsonLdString(data: unknown): string {
  return JSON.stringify(data).replace(/</g, "\\u003c");
}

export const ORGANIZATION_LD = {
  "@type": "Organization",
  "@id": `${SITE_ORIGIN}/#organization`,
  name: "Nurion Dev Labs",
  url: SITE_ORIGIN,
  logo: absoluteUrl("/apple-icon.png"),
  sameAs: [siteConfig.frameworkRepo, siteConfig.siteRepo],
};

/** Structured data for the site. Every value comes from the framework README or repository metadata. */
export function siteJsonLd() {
  return {
    "@context": "https://schema.org",
    "@graph": [
      ORGANIZATION_LD,
      {
        "@type": "WebSite",
        "@id": `${SITE_ORIGIN}/#website`,
        url: SITE_ORIGIN,
        name: siteConfig.name,
        description: SITE_DESCRIPTION,
        inLanguage: "en",
        publisher: { "@id": `${SITE_ORIGIN}/#organization` },
      },
      {
        "@type": "SoftwareApplication",
        "@id": `${SITE_ORIGIN}/#software`,
        name: siteConfig.name,
        description: SITE_DESCRIPTION,
        url: SITE_ORIGIN,
        applicationCategory: "DeveloperApplication",
        applicationSubCategory: "Web framework",
        programmingLanguage: "Python",
        softwareVersion: "1.0.1",
        license: "https://www.apache.org/licenses/LICENSE-2.0",
        codeRepository: siteConfig.frameworkRepo,
        downloadUrl: siteConfig.pypi,
        installUrl: siteConfig.pypi,
        isAccessibleForFree: true,
        offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
        author: { "@id": `${SITE_ORIGIN}/#organization` },
        publisher: { "@id": `${SITE_ORIGIN}/#organization` },
      },
    ],
  };
}

/** Breadcrumb structured data. Pass the trail from the home page to the current page. */
export function breadcrumbJsonLd(trail: { name: string; path: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: trail.map((item, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: item.name,
      item: absoluteUrl(item.path),
    })),
  };
}
