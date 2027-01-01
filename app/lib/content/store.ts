import "server-only";
import { readFileSync } from "node:fs";
import path from "node:path";
import type { ContentIndex, ContentManifest, DocMeta, ExampleMeta, TutorialMeta } from "./types";

/**
 * Build-time reader for the generated content. Only used from server components
 * and generateStaticParams. Every lookup goes through the index first, so a slug
 * can never address a file that the build did not generate.
 */
const generatedDir = path.join(process.cwd(), "generated");
let indexCache: ContentIndex | null = null;

export function getIndex(): ContentIndex {
  if (!indexCache) {
    indexCache = JSON.parse(readFileSync(path.join(generatedDir, "content-index.json"), "utf8")) as ContentIndex;
  }
  return indexCache;
}

export function getManifest(): ContentManifest {
  return getIndex().manifest;
}

export function getDoc(slug: string): DocMeta | undefined {
  return getIndex().docs.find((d) => d.slug === slug);
}

export function getDocHtml(slug: string): string {
  return readFileSync(path.join(generatedDir, "html", "docs", `${slug || "index"}.html`), "utf8");
}

export function getTutorial(slug: string): TutorialMeta | undefined {
  return getIndex().tutorials.find((t) => t.slug === slug);
}

export function getTutorialHtml(slug: string): string {
  return readFileSync(path.join(generatedDir, "html", "tutorials", `${slug}.html`), "utf8");
}

export function getExample(slug: string): ExampleMeta | undefined {
  if (!getIndex().examples.some((e) => e.slug === slug)) return undefined;
  return JSON.parse(readFileSync(path.join(generatedDir, "examples", `${slug}.json`), "utf8")) as ExampleMeta;
}
