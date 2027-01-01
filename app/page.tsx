import { ArrowRight, BookOpen, Code2 } from "lucide-react";
import { Hero } from "@/components/hero/Hero";
import { FeatureGrid } from "@/components/features/FeatureGrid";
import { GlassButton } from "@/components/glass/GlassButton";
import { FilePanel } from "@/components/glass/FilePanel";
import { SectionReveal } from "@/components/common/SectionReveal";
import { GitHubMark } from "@/components/common/GitHubMark";
import { siteConfig, FRAMEWORK_REPO } from "@/lib/config";
import { getIndex, getManifest } from "@/lib/content/store";

export default async function HomePage() {
  const manifest = getManifest();
  const { tutorials, examples } = getIndex();

  return (
    <>
      <Hero />

      <section aria-label="Source of truth" className="mx-auto max-w-7xl px-4 sm:px-6">
        <SectionReveal>
          <FilePanel name="ultraf.lock" variant="doc" bodyClassName="grid gap-4 p-5 sm:grid-cols-[1fr_auto] sm:items-center sm:p-6">
            <p className="text-pretty text-muted">
              Every doc, example, and snippet on this site is rendered from the UltraF-API repository at a pinned commit.
              The site is a viewer over the real source, not a copy of it.
            </p>
            <dl className="grid grid-cols-2 gap-x-6 gap-y-1 font-mono text-sm sm:text-right">
              <dt className="text-muted">version</dt>
              <dd>{manifest.version}</dd>
              <dt className="text-muted">ref</dt>
              <dd className="text-cyan">{manifest.ref.slice(0, 12)}</dd>
              <dt className="text-muted">docs</dt>
              <dd>{manifest.counts.docs}</dd>
              <dt className="text-muted">examples</dt>
              <dd>{examples.length}</dd>
            </dl>
          </FilePanel>
        </SectionReveal>
      </section>

      <FeatureGrid />

      <section aria-labelledby="paths-heading" className="mx-auto grid max-w-7xl gap-5 px-4 pb-20 sm:px-6 md:grid-cols-2">
        <SectionReveal className="h-full">
          <FilePanel name="getting-started.md" variant="doc" interactive className="h-full">
            <div className="flex h-full flex-col gap-4 p-6 sm:p-8">
              <BookOpen className="size-6 text-cyan" aria-hidden="true" />
              <h2 id="paths-heading" className="text-fluid-h2 font-display font-semibold">
                Read the docs
              </h2>
              <p className="text-muted">
                Installation, routing, security, database, deployment, and the full API reference. Each page links back to
                its source file.
              </p>
              <div className="mt-auto pt-2">
                <GlassButton href="/docs" variant="primary">
                  Open documentation <ArrowRight className="size-4" aria-hidden="true" />
                </GlassButton>
              </div>
            </div>
          </FilePanel>
        </SectionReveal>

        <SectionReveal delay={0.08} className="h-full">
          <FilePanel name="examples/" variant="source" interactive className="h-full">
            <div className="flex h-full flex-col gap-4 p-6 sm:p-8">
              <Code2 className="size-6 text-rust" aria-hidden="true" />
              <h2 className="text-fluid-h2 font-display font-semibold">
                {tutorials.length} lessons · {examples.length} examples
              </h2>
              <p className="text-muted">
                Follow the learning path from a first route to a production deployment, or browse the framework&apos;s
                own example apps file by file.
              </p>
              <div className="mt-auto flex flex-wrap gap-3 pt-2">
                <GlassButton href="/tutorials">Tutorials</GlassButton>
                <GlassButton href="/examples">Examples</GlassButton>
              </div>
            </div>
          </FilePanel>
        </SectionReveal>
      </section>

      <section className="mx-auto max-w-7xl px-4 pb-8 sm:px-6">
        <SectionReveal>
          <div className="glass flex flex-col items-start justify-between gap-4 rounded-3xl p-6 sm:flex-row sm:items-center sm:p-8">
            <p className="font-display text-xl font-semibold">
              Built on UltraF-API, a Python framework with a Rust core.
            </p>
            <div className="flex flex-wrap gap-3">
              <GlassButton href={siteConfig.frameworkRepo} external>
                <GitHubMark className="size-4" /> {FRAMEWORK_REPO}
              </GlassButton>
              <GlassButton href={siteConfig.pypi} external>
                PyPI
              </GlassButton>
            </div>
          </div>
        </SectionReveal>
      </section>
    </>
  );
}
