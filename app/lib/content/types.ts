/** Shared content types. Produced by scripts/build-content.ts, read by the site at build time. */

export interface TocItem {
  id: string;
  text: string;
  depth: 2 | 3;
}

export interface DocMeta {
  /** URL slug under /docs. The overview page (docs/index.md) has slug "". */
  slug: string;
  /** Path of the source file relative to the framework repo root, e.g. "docs/routing.md". */
  sourcePath: string;
  title: string;
  description: string;
  /** Sidebar group, e.g. "Core", "Studio", "Architecture". */
  section: string;
  toc: TocItem[];
}

export interface TutorialMeta {
  slug: string;
  title: string;
  description: string;
  order: number;
  /** Path of the source file relative to this website repo root. */
  sourcePath: string;
  toc: TocItem[];
}

export interface ExampleFile {
  /** Path relative to the example directory, e.g. "routes.py". */
  name: string;
  /** Path relative to the framework repo root. */
  sourcePath: string;
  language: string;
  /** Build-time Shiki HTML for the file contents (trusted, generated). */
  html: string;
  lineCount: number;
}

export interface ExampleMeta {
  slug: string;
  title: string;
  description: string;
  /** Source directory relative to the framework repo root, e.g. "examples/hello-world". */
  sourcePath: string;
  readmeHtml: string;
  files: ExampleFile[];
}

export interface ContentManifest {
  /** Framework repository, owner/name. */
  repo: string;
  /** Pinned framework commit SHA or tag the content was rendered from. */
  ref: string;
  /** UltraF package version recorded in ultraf.lock. */
  version: string;
  /** PyPI distribution name to install, e.g. ultraf-api. */
  package: string;
  /** ISO timestamp of the build. */
  builtAt: string;
  counts: { docs: number; tutorials: number; examples: number };
  warnings: string[];
}

export interface ContentIndex {
  manifest: ContentManifest;
  docs: DocMeta[];
  tutorials: TutorialMeta[];
  examples: { slug: string; title: string; description: string; sourcePath: string; fileCount: number }[];
}
