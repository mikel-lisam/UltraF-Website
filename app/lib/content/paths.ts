/**
 * Pure path helpers shared by the build script and the tests.
 * All paths here are POSIX-style and relative to the framework repo root.
 */

/** Resolve a relative link found in `fromFile` against the repo root. Returns null for absolute/external links. */
export function resolveRepoPath(fromFile: string, href: string): string | null {
  if (
    !href ||
    /^[a-z][a-z0-9+.-]*:/i.test(href) ||
    href.startsWith("//") ||
    href.startsWith("/") ||
    href.startsWith("#")
  ) {
    return null;
  }
  const [pathPart] = href.split("#");
  if (!pathPart) return null;
  const base = fromFile.split("/").slice(0, -1);
  const out: string[] = [...base];
  for (const seg of pathPart.split("/")) {
    if (seg === "" || seg === ".") continue;
    if (seg === "..") {
      if (out.length === 0) return null; // escapes the repo
      out.pop();
    } else {
      out.push(seg);
    }
  }
  return out.join("/");
}

/** Docs slug for a file under docs/, e.g. "docs/api-reference/app.md" -> "api-reference/app". The overview is "". */
export function docSlugFromPath(sourcePath: string): string | null {
  if (!sourcePath.startsWith("docs/") || !sourcePath.endsWith(".md")) return null;
  const rel = sourcePath.slice("docs/".length, -".md".length);
  return rel === "index" ? "" : rel;
}

/** Slugify a heading the same way rehype-slug does for common ASCII headings. */
export function slugify(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^\p{L}\p{N}\s-]/gu, "")
    .replace(/\s+/g, "-");
}

/** Split YAML-style frontmatter (simple `key: value` pairs only) from a Markdown body. */
export function parseFrontmatter(source: string): { data: Record<string, string>; body: string } {
  const match = /^---\r?\n([\s\S]*?)\r?\n---\r?\n?/.exec(source);
  if (!match) return { data: {}, body: source };
  const data: Record<string, string> = {};
  for (const line of match[1].split(/\r?\n/)) {
    const idx = line.indexOf(":");
    if (idx <= 0) continue;
    const key = line.slice(0, idx).trim();
    let value = line.slice(idx + 1).trim();
    if ((value.startsWith('"') && value.endsWith('"')) || (value.startsWith("'") && value.endsWith("'"))) {
      value = value.slice(1, -1);
    }
    data[key] = value;
  }
  return { data, body: source.slice(match[0].length) };
}

/** First Markdown H1 text, or the fallback. */
export function extractTitle(markdown: string, fallback: string): string {
  const m = /^#\s+(.+)$/m.exec(markdown);
  return m ? m[1].replace(/[`*_]/g, "").trim() : fallback;
}

/** First prose paragraph (skips headings, HTML blocks, tables, lists, code), trimmed to `max` chars. */
export function extractDescription(markdown: string, max = 180): string {
  const blocks = markdown.split(/\n\s*\n/);
  for (const raw of blocks) {
    const block = raw.trim();
    if (!block) continue;
    if (/^(#|<|\||```|-|\*|\d+\.|>)/.test(block)) continue;
    const text = block
      .replace(/\[([^\]]+)\]\([^)]*\)/g, "$1")
      .replace(/[`*_]/g, "")
      .replace(/\s+/g, " ")
      .trim();
    if (!text) continue;
    return text.length > max ? `${text.slice(0, max - 1).trimEnd()}…` : text;
  }
  return "";
}
