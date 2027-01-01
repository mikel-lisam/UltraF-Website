import { ExternalLink, Pencil } from "lucide-react";
import { FRAMEWORK_REPO, githubBlob } from "@/lib/config";

/**
 * "View source" links to the file at the pinned commit (what this page was built from).
 * "Edit on GitHub" links to the default branch, where contributions belong.
 */
export function SourceLink({
  commit,
  sourcePath,
  editHref,
}: {
  commit: string;
  sourcePath: string;
  editHref?: string;
}) {
  return (
    <div className="flex flex-wrap gap-2">
      <a href={githubBlob(commit, sourcePath)} target="_blank" rel="noopener noreferrer" className="chip hover:text-fg">
        <ExternalLink className="size-3" aria-hidden="true" />
        View source · {sourcePath}
      </a>
      {editHref ? (
        <a href={editHref} target="_blank" rel="noopener noreferrer" className="chip hover:text-fg">
          <Pencil className="size-3" aria-hidden="true" />
          Edit on GitHub
        </a>
      ) : null}
    </div>
  );
}

/** Edit URL for a framework file on its default branch. */
export function frameworkEditUrl(sourcePath: string): string {
  return `https://github.com/${FRAMEWORK_REPO}/edit/main/${sourcePath}`;
}
