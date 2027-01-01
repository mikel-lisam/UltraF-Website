import { FileCode2, Folder } from "lucide-react";

/** Glass file-tree visualisation of an example's files. Purely presentational. */
export function ExampleTree({ root, files }: { root: string; files: string[] }) {
  return (
    <div className="font-mono text-xs text-muted" aria-label={`File tree for ${root}`}>
      <p className="flex items-center gap-2 text-fg">
        <Folder className="size-3.5 text-cyan" aria-hidden="true" />
        {root}/
      </p>
      <ul className="mt-2 space-y-1 border-l border-line pl-4">
        {files.map((f) => (
          <li key={f} className="flex items-center gap-2">
            <FileCode2 className="size-3 shrink-0" aria-hidden="true" />
            <span className="truncate">{f}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
