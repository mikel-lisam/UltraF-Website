import type { ReactNode } from "react";
import { Sidebar, type SidebarGroup } from "./Sidebar";
import { TableOfContents } from "./TableOfContents";
import type { TocItem } from "@/lib/content/types";

/** Shared three-column shell for docs, tutorials and examples: sidebar, article, outline. */
export function DocLayout({
  groups,
  navLabel,
  basePath,
  toc,
  children,
}: {
  groups: SidebarGroup[];
  navLabel: string;
  basePath: string;
  toc: TocItem[];
  children: ReactNode;
}) {
  return (
    <div className="mx-auto grid max-w-7xl gap-8 px-4 pt-8 pb-16 sm:px-6 lg:grid-cols-[240px_minmax(0,1fr)] xl:grid-cols-[250px_minmax(0,1fr)_220px]">
      <aside className="lg:sticky lg:top-28 lg:max-h-[calc(100dvh-8rem)] lg:self-start lg:overflow-y-auto lg:pr-2">
        <Sidebar groups={groups} label={navLabel} basePath={basePath} />
      </aside>
      <article className="min-w-0">{children}</article>
      {toc.length > 0 ? (
        <aside className="hidden xl:sticky xl:top-28 xl:block xl:self-start">
          <TableOfContents items={toc} />
        </aside>
      ) : null}
    </div>
  );
}
