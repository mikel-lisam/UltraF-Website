import { notFound } from "next/navigation";
import { DocLayout } from "./DocLayout";
import { Prose } from "./Prose";
import { FilePanel } from "@/components/glass/FilePanel";
import { GlassBadge } from "@/components/glass/GlassBadge";
import { SourceLink, frameworkEditUrl } from "@/components/common/SourceLink";
import { getDoc, getDocHtml, getManifest } from "@/lib/content/store";
import { docNavGroups } from "@/lib/content/navigation";

/** Server-rendered docs page for a slug: sidebar, source links, glass file panel with the prose, and outline. */
export function DocPage({ slug }: { slug: string }) {
  const doc = getDoc(slug);
  if (!doc) notFound();
  const html = getDocHtml(slug);
  const manifest = getManifest();
  const fileName = doc.sourcePath.split("/").pop() ?? doc.sourcePath;

  return (
    <DocLayout groups={docNavGroups()} navLabel="Documentation" basePath="/docs" toc={doc.toc}>
      <div className="reveal space-y-5">
        <div className="flex flex-wrap items-center gap-2">
          <GlassBadge className="text-cyan">{doc.section}</GlassBadge>
          <GlassBadge>UltraF {manifest.version}</GlassBadge>
        </div>
        <SourceLink
          commit={manifest.ref}
          sourcePath={doc.sourcePath}
          editHref={frameworkEditUrl(doc.sourcePath)}
        />
        <FilePanel name={fileName} variant="doc" bodyClassName="p-5 sm:p-10">
          <Prose html={html} />
        </FilePanel>
      </div>
    </DocLayout>
  );
}
