/**
 * Builds the typed content index and pre-rendered HTML from:
 *   - the pinned framework checkout in .cache/ (docs/ and examples/)
 *   - the site-authored tutorials in content/tutorials/
 * Output goes to generated/ (gitignored). Hard errors fail the build; broken
 * internal links are reported as warnings in generated/manifest.json.
 */
import { existsSync, mkdirSync, readFileSync, readdirSync, statSync, writeFileSync, rmSync } from "node:fs";
import path from "node:path";
import { renderMarkdown, highlightCode, languageFor, REPO } from "../app/lib/content/markdown";
import {
  docSlugFromPath,
  extractDescription,
  extractTitle,
  parseFrontmatter,
} from "../app/lib/content/paths";
import type {
  ContentIndex,
  DocMeta,
  ExampleMeta,
  ExampleFile,
  TutorialMeta,
  ContentManifest,
} from "../app/lib/content/types";

const root = path.resolve(__dirname, "..");
const lock = JSON.parse(readFileSync(path.join(root, "ultraf.lock"), "utf8")) as {
  repo: string;
  ref: string;
  version: string;
  package: string;
};
const ref = (process.env.ULTRAF_FRAMEWORK_REF || lock.ref).trim();
const sourceRoot = path.join(root, ".cache", `ultraf-${ref.replace(/\//g, "_")}`);
const outRoot = path.join(root, "generated");
const MAX_EXAMPLE_FILE_BYTES = 60 * 1024;

if (!existsSync(path.join(sourceRoot, ".complete"))) {
  throw new Error(`Framework source for ${ref} not found. Run scripts/fetch-framework-docs.ts first.`);
}

function walk(dir: string, base = dir): string[] {
  const out: string[] = [];
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    if (entry.name.startsWith(".")) continue;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) out.push(...walk(full, base));
    else out.push(path.relative(base, full).split(path.sep).join("/"));
  }
  return out.sort();
}

function writeJson(file: string, data: unknown) {
  mkdirSync(path.dirname(file), { recursive: true });
  writeFileSync(file, JSON.stringify(data, null, 2));
}

function sectionFor(slug: string): string {
  if (slug === "") return "Overview";
  if (slug.startsWith("studio")) return "Studio";
  const [first, ...rest] = slug.split("/");
  if (rest.length === 0) return "Core";
  const names: Record<string, string> = {
    "api-reference": "API reference",
    architecture: "Architecture",
    guides: "Guides",
  };
  return names[first] ?? first.replace(/-/g, " ");
}

async function main() {
  rmSync(outRoot, { recursive: true, force: true });
  mkdirSync(outRoot, { recursive: true });
  const warnings: string[] = [];

  // ---- Docs --------------------------------------------------------------
  const docFiles = walk(path.join(sourceRoot, "docs")).filter((f) => f.endsWith(".md"));
  const docSlugs = new Set<string>();
  for (const file of docFiles) {
    const slug = docSlugFromPath(`docs/${file}`);
    if (slug !== null) docSlugs.add(slug);
  }
  const exampleSlugs = new Set(
    readdirSync(path.join(sourceRoot, "examples"), { withFileTypes: true })
      .filter((e) => e.isDirectory())
      .map((e) => e.name),
  );

  const docs: DocMeta[] = [];
  for (const file of docFiles) {
    const sourcePath = `docs/${file}`;
    const slug = docSlugFromPath(sourcePath);
    if (slug === null) continue;
    const markdown = readFileSync(path.join(sourceRoot, sourcePath), "utf8");
    const { html, toc } = await renderMarkdown(markdown, {
      sourcePath,
      ref,
      docSlugs,
      exampleSlugs,
      warnings,
    });
    const htmlFile = path.join(outRoot, "html", "docs", `${slug || "index"}.html`);
    mkdirSync(path.dirname(htmlFile), { recursive: true });
    writeFileSync(htmlFile, html);
    docs.push({
      slug,
      sourcePath,
      title: extractTitle(markdown, slug === "" ? "Documentation" : path.basename(file, ".md")),
      description: extractDescription(markdown),
      section: sectionFor(slug),
      toc,
    });
  }
  docs.sort((a, b) => a.slug.localeCompare(b.slug));

  // ---- Tutorials (authored in this repo) ----------------------------------
  const tutorials: TutorialMeta[] = [];
  const tutorialDir = path.join(root, "content", "tutorials");
  const tutorialFiles = existsSync(tutorialDir)
    ? readdirSync(tutorialDir).filter((f) => f.endsWith(".md")).sort()
    : [];
  for (const file of tutorialFiles) {
    const sourcePath = `content/tutorials/${file}`;
    const raw = readFileSync(path.join(root, sourcePath), "utf8");
    const { data, body } = parseFrontmatter(raw);
    const slug = file.replace(/\.md$/, "").replace(/^\d+-/, "");
    const { html, toc } = await renderMarkdown(body, {
      sourcePath,
      ref,
      docSlugs,
      exampleSlugs,
      warnings,
    });
    const htmlFile = path.join(outRoot, "html", "tutorials", `${slug}.html`);
    mkdirSync(path.dirname(htmlFile), { recursive: true });
    writeFileSync(htmlFile, html);
    tutorials.push({
      slug,
      title: data.title || extractTitle(body, slug),
      description: data.description || extractDescription(body),
      order: Number(data.order ?? 999),
      sourcePath,
      toc,
    });
  }
  tutorials.sort((a, b) => a.order - b.order || a.slug.localeCompare(b.slug));

  // ---- Examples (framework examples/) -------------------------------------
  const examples: ExampleMeta[] = [];
  for (const name of [...exampleSlugs].sort()) {
    const dirPath = `examples/${name}`;
    const readmePath = path.join(sourceRoot, dirPath, "README.md");
    const readme = existsSync(readmePath) ? readFileSync(readmePath, "utf8") : "";
    const readmeRender = readme
      ? await renderMarkdown(readme, { sourcePath: `${dirPath}/README.md`, ref, docSlugs, exampleSlugs, warnings })
      : { html: "", toc: [] };

    const files: ExampleFile[] = [];
    for (const rel of walk(path.join(sourceRoot, dirPath))) {
      if (rel === "README.md") continue;
      const full = path.join(sourceRoot, dirPath, rel);
      if (statSync(full).size > MAX_EXAMPLE_FILE_BYTES) continue;
      const buffer = readFileSync(full);
      if (buffer.includes(0)) continue; // skip binary files
      const code = buffer.toString("utf8");
      const language = languageFor(path.basename(rel));
      files.push({
        name: rel,
        sourcePath: `${dirPath}/${rel}`,
        language,
        html: await highlightCode(code.replace(/\n$/, ""), language),
        lineCount: code.split("\n").length - (code.endsWith("\n") ? 1 : 0),
      });
    }

    examples.push({
      slug: name,
      title: name.split("-").map((w) => w.charAt(0).toUpperCase() + w.slice(1)).join(" "),
      description: extractDescription(readme) || `Framework example: ${name}.`,
      sourcePath: dirPath,
      readmeHtml: readmeRender.html,
      files,
    });
  }

  // ---- Write index + manifest --------------------------------------------
  for (const ex of examples) {
    writeJson(path.join(outRoot, "examples", `${ex.slug}.json`), ex);
  }

  const manifest: ContentManifest = {
    repo: lock.repo,
    ref,
    version: lock.version,
    package: lock.package,
    builtAt: new Date().toISOString(),
    counts: { docs: docs.length, tutorials: tutorials.length, examples: examples.length },
    warnings,
  };
  const index: ContentIndex = {
    manifest,
    docs,
    tutorials,
    examples: examples.map(({ slug, title, description, sourcePath, files }) => ({
      slug,
      title,
      description,
      sourcePath,
      fileCount: files.length,
    })),
  };
  writeJson(path.join(outRoot, "content-index.json"), index);
  writeJson(path.join(outRoot, "manifest.json"), manifest);

  console.log(
    `[content] ${docs.length} docs, ${tutorials.length} tutorials, ${examples.length} examples from ${REPO}@${ref.slice(0, 12)}`,
  );
  for (const w of warnings) console.warn(`[content] warning: ${w}`);
}

main().catch((err) => {
  console.error(`[content] build failed: ${err instanceof Error ? err.stack || err.message : String(err)}`);
  process.exit(1);
});
