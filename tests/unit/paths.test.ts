import { describe, expect, it } from "vitest";
import {
  docSlugFromPath,
  extractDescription,
  extractTitle,
  parseFrontmatter,
  resolveRepoPath,
  slugify,
} from "@/lib/content/paths";

describe("resolveRepoPath", () => {
  it("resolves relative links against the source file's directory", () => {
    expect(resolveRepoPath("docs/api-reference/app.md", "../routing.md")).toBe("docs/routing.md");
    expect(resolveRepoPath("docs/index.md", "guides/testing.md#setup")).toBe("docs/guides/testing.md");
  });

  it("returns null for external, absolute, anchor-only and escaping links", () => {
    expect(resolveRepoPath("docs/index.md", "https://example.com")).toBeNull();
    expect(resolveRepoPath("docs/index.md", "/docs/routing")).toBeNull();
    expect(resolveRepoPath("docs/index.md", "#install")).toBeNull();
    expect(resolveRepoPath("docs/index.md", "../../../etc/passwd")).toBeNull();
  });
});

describe("docSlugFromPath", () => {
  it("maps docs files to URL slugs and the overview to the empty slug", () => {
    expect(docSlugFromPath("docs/index.md")).toBe("");
    expect(docSlugFromPath("docs/api-reference/app.md")).toBe("api-reference/app");
    expect(docSlugFromPath("examples/hello-world/main.py")).toBeNull();
  });
});

describe("parseFrontmatter", () => {
  it("parses simple key/value pairs and strips the block from the body", () => {
    const { data, body } = parseFrontmatter('---\ntitle: "Routing"\norder: 2\n---\n# Body\n');
    expect(data).toEqual({ title: "Routing", order: "2" });
    expect(body).toBe("# Body\n");
  });

  it("returns the source unchanged when there is no frontmatter", () => {
    expect(parseFrontmatter("# Plain")).toEqual({ data: {}, body: "# Plain" });
  });
});

describe("markdown metadata", () => {
  it("extracts the first H1 as the title", () => {
    expect(extractTitle("intro\n\n# The `Title`\n", "fallback")).toBe("The Title");
    expect(extractTitle("no heading", "fallback")).toBe("fallback");
  });

  it("extracts the first prose paragraph, skipping HTML and headings", () => {
    const md = '# T\n\n<p align="center">logo</p>\n\nUltraF is a **typed** framework. See [docs](x.md).\n\nMore.';
    expect(extractDescription(md)).toBe("UltraF is a typed framework. See docs.");
  });

  it("truncates long descriptions with an ellipsis", () => {
    const long = "word ".repeat(100);
    const out = extractDescription(long, 50);
    expect(out.length).toBeLessThanOrEqual(50);
    expect(out.endsWith("…")).toBe(true);
  });
});

describe("slugify", () => {
  it("produces GitHub-style anchors", () => {
    expect(slugify("Your First Application")).toBe("your-first-application");
  });
});
