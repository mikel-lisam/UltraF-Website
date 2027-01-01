import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { FilePanel } from "@/components/glass/FilePanel";
import { ExampleTree } from "./ExampleTree";
import type { ExampleMeta } from "@/lib/content/types";

/** Gallery card: a glass directory-file with a mini file tree and a link to the example. */
export function ExampleCard({ example }: { example: ExampleMeta }) {
  return (
    <FilePanel name={`${example.slug}/`} variant="source" interactive className="h-full">
      <Link
        href={`/examples/${example.slug}`}
        className="flex h-full flex-col gap-4 p-5 after:absolute after:inset-0 after:content-['']"
      >
        <div className="space-y-2">
          <h2 className="font-display text-xl font-semibold">{example.title}</h2>
          <p className="text-sm text-muted">{example.description}</p>
        </div>
        <ExampleTree root={example.slug} files={example.files.map((f) => f.name)} />
        <span className="mt-auto inline-flex items-center gap-1 text-sm font-medium text-cyan">
          View example <ArrowRight className="size-4" aria-hidden="true" />
        </span>
      </Link>
    </FilePanel>
  );
}
