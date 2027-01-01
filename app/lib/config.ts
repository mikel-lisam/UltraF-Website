/** Site-wide configuration: navigation, external links and metadata. Single source for site metadata. */

export const REPO_OWNER = "mikel-lisam";
export const FRAMEWORK_REPO = `${REPO_OWNER}/UltraF-API`;
export const SITE_REPO = `${REPO_OWNER}/UltraF-Website`;

export const siteConfig = {
  name: "UltraF-API",
  tagline: "Maximum capability. Minimum complexity.",
  description:
    "UltraF-API is a typed Python web framework with a native Rust runtime core. Documentation, tutorials, and examples, rendered from the framework repository.",
  url: process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000",
  frameworkRepo: `https://github.com/${FRAMEWORK_REPO}`,
  siteRepo: `https://github.com/${SITE_REPO}`,
  pypi: "https://pypi.org/project/ultraf-api/",
  nav: [
    { href: "/docs", label: "Docs" },
    { href: "/tutorials", label: "Tutorials" },
    { href: "/examples", label: "Examples" },
    { href: "/playground", label: "Playground" },
  ],
} as const;

export function githubBlob(ref: string, path: string): string {
  return `https://github.com/${FRAMEWORK_REPO}/blob/${ref}/${path}`;
}

export function githubCommit(ref: string): string {
  return `https://github.com/${FRAMEWORK_REPO}/commit/${ref}`;
}

export function siteEditUrl(sourcePath: string): string {
  return `${siteConfig.siteRepo}/blob/main/${sourcePath}`;
}
