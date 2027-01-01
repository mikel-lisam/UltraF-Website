"use client";

import { useEffect, useState } from "react";
import type { TocItem } from "@/lib/content/types";
import { cn } from "@/lib/cn";

/** "On this page" glass outline. Highlights the heading currently in view (scroll-spy). */
export function TableOfContents({ items }: { items: TocItem[] }) {
  const [activeId, setActiveId] = useState<string | null>(null);

  useEffect(() => {
    if (items.length === 0) return;
    const headings = items
      .map((item) => document.getElementById(item.id))
      .filter((el): el is HTMLElement => el !== null);
    if (headings.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (visible.length > 0) setActiveId(visible[0].target.id);
      },
      { rootMargin: "-20% 0px -65% 0px", threshold: 0 },
    );
    headings.forEach((h) => observer.observe(h));
    return () => observer.disconnect();
  }, [items]);

  if (items.length === 0) return null;

  return (
    <nav aria-label="On this page" className="glass rounded-2xl p-4 text-sm">
      <p className="mb-3 font-mono text-[0.7rem] uppercase tracking-[0.16em] text-muted">On this page</p>
      <ul className="space-y-0.5">
        {items.map((item) => {
          const active = activeId === item.id;
          return (
            <li key={item.id} className={item.depth === 3 ? "pl-4" : undefined}>
              <a
                href={`#${item.id}`}
                aria-current={active ? "location" : undefined}
                className={cn(
                  "flex min-h-8 items-center gap-2 rounded-lg px-2 transition-colors",
                  active ? "text-cyan" : "text-muted hover:text-fg",
                )}
              >
                <span
                  aria-hidden="true"
                  className={cn(
                    "h-4 w-px transition-colors",
                    active ? "bg-cyan shadow-[0_0_8px_var(--color-cyan)]" : "bg-line",
                  )}
                />
                <span className="line-clamp-2">{item.text}</span>
              </a>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
