import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

/** Small glass label / chip. */
export function GlassBadge({ children, className }: { children: ReactNode; className?: string }) {
  return <span className={cn("chip", className)}>{children}</span>;
}
