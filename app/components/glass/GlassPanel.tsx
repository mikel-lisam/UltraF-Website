import type { ReactNode, HTMLAttributes } from "react";
import { cn } from "@/lib/cn";

interface GlassPanelProps extends HTMLAttributes<HTMLDivElement> {
  /** Lift + glow on hover/focus. Use for interactive cards. */
  interactive?: boolean;
  /** Light diagonal sweep on hover. */
  sheen?: boolean;
  /** Folded top-right corner. */
  dogEar?: boolean;
  children: ReactNode;
}

/** Core glass primitive. Every panel on the site is built from this recipe. */
export function GlassPanel({ interactive, sheen, dogEar, className, children, ...rest }: GlassPanelProps) {
  return (
    <div
      className={cn(
        "glass",
        interactive && "glass-lift",
        sheen && "glass-sheen",
        dogEar && "dog-ear",
        className,
      )}
      {...rest}
    >
      {children}
    </div>
  );
}
