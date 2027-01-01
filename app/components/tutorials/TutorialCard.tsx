import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { FilePanel } from "@/components/glass/FilePanel";
import type { TutorialMeta } from "@/lib/content/types";

/** Glass lesson card. The filename matches the source file in content/tutorials/. */
export function TutorialCard({ tutorial }: { tutorial: TutorialMeta }) {
  const fileName = tutorial.sourcePath.split("/").pop() ?? tutorial.slug;
  return (
    <FilePanel name={fileName} variant="doc" interactive className="h-full">
      <Link href={`/tutorials/${tutorial.slug}`} className="flex h-full flex-col gap-3 p-5 after:absolute after:inset-0 after:content-['']">
        <p className="font-mono text-xs uppercase tracking-[0.16em] text-cyan">
          Lesson {String(tutorial.order).padStart(2, "0")}
        </p>
        <h2 className="font-display text-xl font-semibold">{tutorial.title}</h2>
        <p className="text-sm text-muted">{tutorial.description}</p>
        <span className="mt-auto inline-flex items-center gap-1 text-sm font-medium text-cyan">
          Open lesson <ArrowRight className="size-4" aria-hidden="true" />
        </span>
      </Link>
    </FilePanel>
  );
}
