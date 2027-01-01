"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/cn";

export interface SidebarItem {
  href: string;
  title: string;
}

export interface SidebarGroup {
  title: string;
  items: SidebarItem[];
}

/** Grouped docs navigation with an animated active state. Collapses into a <details> on small screens. */
export function Sidebar({ groups, label, basePath }: { groups: SidebarGroup[]; label: string; basePath: string }) {
  const pathname = usePathname();
  const list = (
    <nav aria-label={label} className="space-y-6">
      {groups.map((group) => (
        <div key={group.title}>
          <p className="mb-2 px-3 font-mono text-[0.7rem] uppercase tracking-[0.16em] text-muted">{group.title}</p>
          <ul className="space-y-0.5">
            {group.items.map((item) => {
              const active = pathname === item.href;
              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    aria-current={active ? "page" : undefined}
                    className={cn(
                      "relative flex min-h-10 items-center gap-2 rounded-xl px-3 text-sm transition-colors duration-200",
                      active
                        ? "bg-brand/10 font-medium text-fg shadow-[inset_0_0_0_1px_rgba(43,111,255,0.35)]"
                        : "text-muted hover:bg-white/5 hover:text-fg",
                    )}
                  >
                    {active ? (
                      <span
                        aria-hidden="true"
                        className="size-1.5 rounded-full bg-cyan shadow-[0_0_10px_var(--color-cyan)]"
                      />
                    ) : null}
                    <span className="truncate">{item.title}</span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      ))}
    </nav>
  );

  return (
    <>
      <details className="glass mb-6 rounded-2xl p-4 lg:hidden" data-base={basePath}>
        <summary className="flex min-h-11 cursor-pointer list-none items-center font-medium">
          Browse {label.toLowerCase()}
        </summary>
        <div className="mt-4 max-h-[60dvh] overflow-y-auto pr-1">{list}</div>
      </details>
      <div className="hidden lg:block">{list}</div>
    </>
  );
}
