import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { DocLayout } from "@/components/docs/DocLayout";
import { Prose } from "@/components/docs/Prose";
import { FilePanel } from "@/components/glass/FilePanel";
import { GlassBadge } from "@/components/glass/GlassBadge";
import { SourceLink } from "@/components/common/SourceLink";
import { siteEditUrl } from "@/lib/config";
import { getIndex, getManifest, getTutorial, getTutorialHtml } from "@/lib/content/store";
import { breadcrumbJsonLd, jsonLdString, pageMetadata } from "@/lib/seo";

type Params = { slug: string };

export const dynamicParams = false;

export function generateStaticParams(): Params[] {
  return getIndex().tutorials.map((t) => ({ slug: t.slug }));
}

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const { slug } = await params;
  const tutorial = getTutorial(slug);
  if (!tutorial) return { title: "Not found" };
  return pageMetadata({
    title: tutorial.title,
    description: tutorial.description ?? `${tutorial.title}: a UltraF-API tutorial.`,
    path: `/tutorials/${slug}`,
    type: "article",
  });
}

export default async function TutorialPage({ params }: { params: Promise<Params> }) {
  const { slug } = await params;
  const tutorial = getTutorial(slug);
  if (!tutorial) notFound();

  const { tutorials } = getIndex();
  const manifest = getManifest();
  const index = tutorials.findIndex((t) => t.slug === slug);
  const prev = tutorials[index - 1];
  const next = tutorials[index + 1];
  const fileName = tutorial.sourcePath.split("/").pop() ?? slug;

  const groups = [
    {
      title: "Learning path",
      items: tutorials.map((t) => ({ href: `/tutorials/${t.slug}`, title: t.title })),
    },
  ];

  return (
    <DocLayout groups={groups} navLabel="Tutorials" basePath="/tutorials" toc={tutorial.toc}>
      <div className="reveal space-y-5">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: jsonLdString(
              breadcrumbJsonLd([
                { name: "Home", path: "/" },
                { name: "Tutorials", path: "/tutorials" },
                { name: tutorial.title, path: `/tutorials/${slug}` },
              ]),
            ),
          }}
        />
        <div className="flex flex-wrap items-center gap-2">
          <GlassBadge className="text-cyan">
            Lesson {String(tutorial.order).padStart(2, "0")} of {tutorials.length}
          </GlassBadge>
          <GlassBadge>UltraF {manifest.version}</GlassBadge>
        </div>
        <SourceLink
          commit={manifest.ref}
          sourcePath={tutorial.sourcePath}
          editHref={siteEditUrl(tutorial.sourcePath)}
        />
        <FilePanel name={fileName} variant="doc" bodyClassName="p-5 sm:p-10">
          <Prose html={getTutorialHtml(slug)} />
        </FilePanel>

        <nav aria-label="Lesson navigation" className="grid gap-4 pt-4 sm:grid-cols-2">
          {prev ? (
            <Link href={`/tutorials/${prev.slug}`} className="glass glass-lift flex min-h-16 items-center gap-3 rounded-2xl p-4">
              <ArrowLeft className="size-4 shrink-0 text-cyan" aria-hidden="true" />
              <span className="min-w-0">
                <span className="block font-mono text-xs uppercase tracking-[0.14em] text-muted">Previous</span>
                <span className="block truncate font-medium">{prev.title}</span>
              </span>
            </Link>
          ) : (
            <span />
          )}
          {next ? (
            <Link
              href={`/tutorials/${next.slug}`}
              className="glass glass-lift flex min-h-16 items-center gap-3 rounded-2xl p-4 text-right sm:col-start-2 sm:justify-end"
            >
              <span className="min-w-0">
                <span className="block font-mono text-xs uppercase tracking-[0.14em] text-muted">Next</span>
                <span className="block truncate font-medium">{next.title}</span>
              </span>
              <ArrowRight className="size-4 shrink-0 text-cyan" aria-hidden="true" />
            </Link>
          ) : null}
        </nav>
      </div>
    </DocLayout>
  );
}
