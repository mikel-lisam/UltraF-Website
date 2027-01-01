import type { ReactNode } from "react";
import { FileCode2, FileText } from "lucide-react";
import { GlassPanel } from "./GlassPanel";
import { cn } from "@/lib/cn";

interface FilePanelProps {
  /** Filename shown in the header strip, e.g. "main.py". Required on every panel. */
  name: string;
  /** "source" = code-forward panel; "doc" = prose-forward panel. */
  variant?: "source" | "doc";
  interactive?: boolean;
  right?: ReactNode;
  className?: string;
  bodyClassName?: string;
  children: ReactNode;
}

/** A glass panel with a filename strip, language dot and a dog-ear: the site's "file" identity. */
export function FilePanel({
  name,
  variant = "source",
  interactive,
  right,
  className,
  bodyClassName,
  children,
}: FilePanelProps) {
  const Icon = variant === "source" ? FileCode2 : FileText;
  return (
    <GlassPanel interactive={interactive} sheen={interactive} dogEar className={cn("overflow-hidden", className)}>
      <div className="file-strip pr-10">
        <span className="lang-dot" aria-hidden="true" />
        <Icon className="size-3.5 shrink-0" aria-hidden="true" />
        <span className="truncate text-fg">{name}</span>
        {right ? <span className="ml-auto flex items-center gap-2">{right}</span> : null}
      </div>
      <div className={cn("relative", bodyClassName)}>{children}</div>
    </GlassPanel>
  );
}
