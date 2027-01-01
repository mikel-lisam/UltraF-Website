import type { Metadata } from "next";
import { PageHeader } from "@/components/common/PageHeader";
import { ExampleCard } from "@/components/examples/ExampleCard";
import { GlassBadge } from "@/components/glass/GlassBadge";
import { getExample, getIndex, getManifest } from "@/lib/content/store";

export const metadata: Metadata = {
  title: "Examples",
  description: "Runnable example apps from the UltraF-API framework repository.",
};

export default function ExamplesPage() {
  const manifest = getManifest();
  const examples = getIndex()
    .examples.map((e) => getExample(e.slug))
    .filter((e): e is NonNullable<typeof e> => Boolean(e));

  return (
    <div className="mx-auto max-w-7xl space-y-10 px-4 pt-12 pb-12 sm:px-6">
      <PageHeader
        eyebrow="Gallery"
        title="Real apps, straight from the framework."
        description="Every example is a directory in the UltraF-API repository. Browse the files here, then open the source on GitHub at the exact commit this site was built from."
      >
        <GlassBadge>{examples.length} examples</GlassBadge>
        <GlassBadge>Pinned to {manifest.ref.slice(0, 10)}</GlassBadge>
      </PageHeader>

      <ul className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
        {examples.map((e) => (
          <li key={e.slug} className="list-none">
            <ExampleCard example={e} />
          </li>
        ))}
      </ul>
    </div>
  );
}
