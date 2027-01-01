import Link from "next/link";
import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

interface GlassButtonProps {
  href: string;
  variant?: "default" | "primary";
  external?: boolean;
  className?: string;
  children: ReactNode;
}

/** Glass CTA link. Meets the 44px touch target minimum. */
export function GlassButton({ href, variant = "default", external, className, children }: GlassButtonProps) {
  const classes = cn("glass-btn", variant === "primary" && "glass-btn--primary", className);
  if (external) {
    return (
      <a href={href} target="_blank" rel="noopener noreferrer" className={classes}>
        {children}
      </a>
    );
  }
  return (
    <Link href={href} className={classes}>
      {children}
    </Link>
  );
}
