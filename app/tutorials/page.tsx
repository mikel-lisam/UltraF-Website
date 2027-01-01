import type { Metadata } from "next";
import { PageHeader } from "@/components/common/PageHeader";
import { TutorialCard } from "@/components/tutorials/TutorialCard";
import { GlassBadge } from "@/components/glass/GlassBadge";
import { getIndex, getManifest } from "@/lib/content/store";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "Tutorials",
  description: "Progressive lessons from installing UltraF-API to deploying it in production.",
  path: "/tutorials",
});

export default function TutorialsPage() {
  const { tutorials } = getIndex();
  const manifest = getManifest();
  return (
    <div className="page-y mx-auto max-w-7xl space-y-8 px-4 sm:px-6">
      <PageHeader
        eyebrow="Learning path"
        title="Build with UltraF, one lesson at a time."
        description="Each lesson is a short, working slice of the framework. The code comes from the framework's own examples, so what you read is what runs."
      >
        <GlassBadge>{tutorials.length} lessons</GlassBadge>
        <GlassBadge>UltraF {manifest.version}</GlassBadge>
      </PageHeader>

      <ol className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {tutorials.map((t) => (
          <li key={t.slug} className="list-none">
            <TutorialCard tutorial={t} />
          </li>
        ))}
      </ol>
    </div>
  );
}
