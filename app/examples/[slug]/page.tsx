import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { PageHeader } from "@/components/common/PageHeader";
import { CopyEnhancer } from "@/components/common/CopyEnhancer";
import { SourceLink } from "@/components/common/SourceLink";
import { FilePanel } from "@/components/glass/FilePanel";
import { GlassBadge } from "@/components/glass/GlassBadge";
import { ExampleTree } from "@/components/examples/ExampleTree";
import { getExample, getIndex, getManifest } from "@/lib/content/store";
import { githubBlob } from "@/lib/config";

type Params = { slug: string };

export const dynamicParams = false;

export function generateStaticParams(): Params[] {
  return getIndex().examples.map((e) => ({ slug: e.slug }));
}

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const { slug } = await params;
  const example = getExample(slug);
  return { title: example?.title, description: example?.description };
}

export default async function ExamplePage({ params }: { params: Promise<Params> }) {
  const { slug } = await params;
  const example = getExample(slug);
  if (!example) notFound();
  const manifest = getManifest();

  return (
    <div className="mx-auto max-w-5xl space-y-10 px-4 pt-12 pb-12 sm:px-6">
      <Link href="/examples" className="inline-flex min-h-11 items-center gap-2 text-sm text-muted hover:text-fg">
        <ArrowLeft className="size-4" aria-hidden="true" /> All examples
      </Link>

      <PageHeader eyebrow="Example" title={example.title} description={example.description}>
        <GlassBadge>{example.files.length} files</GlassBadge>
        <GlassBadge>UltraF {manifest.version}</GlassBadge>
      </PageHeader>

      <SourceLink commit={manifest.ref} sourcePath={example.sourcePath} />

      <div className="grid gap-6 lg:grid-cols-[240px_minmax(0,1fr)]">
        <FilePanel name="structure" variant="doc" bodyClassName="p-4" className="h-fit">
          <ExampleTree root={example.slug} files={example.files.map((f) => f.name)} />
        </FilePanel>

        <div className="min-w-0 space-y-6">
          {example.readmeHtml ? (
            <FilePanel name="README.md" variant="doc" bodyClassName="p-5 sm:p-8">
              <CopyEnhancer html={example.readmeHtml} className="prose-ultraf" />
            </FilePanel>
          ) : null}

          {example.files.map((file) => (
            <FilePanel
              key={file.sourcePath}
              name={file.name}
              variant="source"
              right={
                <a
                  href={githubBlob(manifest.ref, file.sourcePath)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-fg"
                >
                  {file.lineCount} lines ↗
                </a>
              }
            >
              <CopyEnhancer html={file.html} className="code-numbered overflow-x-auto" />
            </FilePanel>
          ))}
        </div>
      </div>
    </div>
  );
}
