import { unified } from "unified";
import remarkParse from "remark-parse";
import remarkGfm from "remark-gfm";
import remarkRehype from "remark-rehype";
import rehypeRaw from "rehype-raw";
import rehypeSlug from "rehype-slug";
import rehypeAutolinkHeadings from "rehype-autolink-headings";
import rehypeStringify from "rehype-stringify";
import rehypeShiki from "@shikijs/rehype";
import { codeToHtml } from "shiki";
import { visit } from "unist-util-visit";
import type { Root, Element, Text, ElementContent } from "hast";
import { resolveRepoPath, docSlugFromPath } from "./paths";
import type { TocItem } from "./types";

export const REPO = "mikel-lisam/UltraF-API";
export const SHIKI_THEMES = { light: "github-light", dark: "github-dark" } as const;

export interface LinkContext {
  /** Framework repo path of the file being rendered, e.g. "docs/routing.md". */
  sourcePath: string;
  /** Pinned framework ref (commit SHA) used for GitHub links. */
  ref: string;
  /** Known docs slugs, so doc-to-doc links resolve to site pages. */
  docSlugs: Set<string>;
  /** Known example directory names, e.g. "hello-world". */
  exampleSlugs: Set<string>;
  /** Collected build warnings (broken internal links). */
  warnings: string[];
}

export interface RenderResult {
  html: string;
  toc: TocItem[];
}

function textOf(node: ElementContent | Root): string {
  if (node.type === "text") return (node as Text).value;
  if ("children" in node) return node.children.map((c) => textOf(c as ElementContent)).join("");
  return "";
}

function isElement(node: unknown): node is Element {
  return typeof node === "object" && node !== null && (node as Element).type === "element";
}

function hasClass(node: Element, cls: string): boolean {
  const value = node.properties?.className;
  return Array.isArray(value) ? value.includes(cls) : false;
}

/** Rewrites relative links/images: docs -> site routes, examples -> site routes, other repo files -> GitHub at the pinned ref. */
function rewriteHref(href: string, ctx: LinkContext, isImage: boolean): string {
  if (!href || href.startsWith("#")) return href;
  const resolved = resolveRepoPath(ctx.sourcePath, href);
  if (resolved === null) return href; // external, absolute or unresolvable
  const hashIndex = href.indexOf("#");
  const anchor = hashIndex >= 0 ? href.slice(hashIndex) : "";

  if (!isImage) {
    const slug = docSlugFromPath(resolved);
    if (slug !== null) {
      if (ctx.docSlugs.has(slug)) return (slug === "" ? "/docs" : `/docs/${slug}`) + anchor;
      ctx.warnings.push(`${ctx.sourcePath}: link to missing doc "${href}"`);
    }
    const exampleMatch = /^examples\/([^/]+)\/?$/.exec(resolved);
    if (exampleMatch && ctx.exampleSlugs.has(exampleMatch[1])) {
      return `/examples/${exampleMatch[1]}`;
    }
    return `https://github.com/${REPO}/${resolved.endsWith("/") ? "tree" : "blob"}/${ctx.ref}/${resolved}${anchor}`;
  }
  return `https://github.com/${REPO}/raw/${ctx.ref}/${resolved}`;
}

function rehypeRewriteLinks(ctx: LinkContext) {
  return (tree: Root) => {
    visit(tree, "element", (node: Element) => {
      if (node.tagName === "a" && typeof node.properties?.href === "string") {
        const href = node.properties.href;
        node.properties.href = rewriteHref(href, ctx, false);
        if (/^https?:/.test(String(node.properties.href))) {
          node.properties.target = "_blank";
          node.properties.rel = ["noopener", "noreferrer"];
        }
      }
      if (node.tagName === "img" && typeof node.properties?.src === "string") {
        node.properties.src = rewriteHref(node.properties.src, ctx, true);
      }
    });
  };
}

/** Collects h2/h3 headings (id + text) into the vfile data so pages can render an "On this page" list. */
function rehypeCollectToc(output: { toc: TocItem[] }) {
  return (tree: Root) => {
    visit(tree, "element", (node: Element) => {
      if (!/^h[23]$/.test(node.tagName)) return;
      const id = node.properties?.id;
      if (typeof id !== "string") return;
      const text = node.children
        .filter((child) => !(isElement(child) && hasClass(child, "heading-anchor")))
        .map((child) => textOf(child as ElementContent))
        .join("")
        .trim();
      output.toc.push({ id, text, depth: node.tagName === "h2" ? 2 : 3 });
    });
  };
}

/** Markdown (GFM + raw HTML) -> trusted, build-time HTML with highlighted code, heading anchors, rewritten links and a TOC. */
export async function renderMarkdown(source: string, ctx: LinkContext): Promise<RenderResult> {
  const toc: TocItem[] = [];
  const file = await unified()
    .use(remarkParse)
    .use(remarkGfm)
    .use(remarkRehype, { allowDangerousHtml: true })
    .use(rehypeRaw)
    .use(rehypeSlug)
    .use(rehypeAutolinkHeadings, {
      behavior: "append",
      properties: { className: ["heading-anchor"], ariaHidden: "true", tabIndex: -1 },
      content: { type: "text", value: "#" },
    })
    .use(rehypeRewriteLinks, ctx)
    .use(rehypeCollectToc, { toc })
    .use(rehypeShiki, { themes: SHIKI_THEMES, fallbackLanguage: "text" })
    .use(rehypeStringify)
    .process(source);
  return { html: String(file), toc };
}

const LANGUAGE_BY_EXTENSION: Record<string, string> = {
  py: "python",
  pyi: "python",
  rs: "rust",
  yaml: "yaml",
  yml: "yaml",
  toml: "toml",
  json: "json",
  md: "markdown",
  sh: "shellscript",
  ini: "ini",
  cfg: "ini",
  txt: "text",
  js: "javascript",
  ts: "typescript",
  go: "go",
};

/** Shiki language id for a source file name, e.g. "main.py" -> "python". */
export function languageFor(fileName: string): string {
  if (fileName === "Dockerfile") return "dockerfile";
  const ext = fileName.includes(".") ? fileName.split(".").pop()!.toLowerCase() : "";
  return LANGUAGE_BY_EXTENSION[ext] ?? "text";
}

/** Highlights a whole source file with line-number-ready markup (dual theme). */
export async function highlightCode(code: string, language: string): Promise<string> {
  return codeToHtml(code, { lang: language, themes: SHIKI_THEMES, defaultColor: "light" }).catch(() =>
    codeToHtml(code, { lang: "text", themes: SHIKI_THEMES, defaultColor: "light" }),
  );
}
