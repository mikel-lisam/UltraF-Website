import "server-only";
import { getIndex } from "./store";

export interface NavGroup {
  title: string;
  items: { href: string; title: string }[];
}

const SECTION_ORDER = ["Overview", "Core", "Guides", "Architecture", "API reference", "Studio"];

/** Sidebar groups for the docs, in a fixed editorial order. Unknown sections sort alphabetically at the end. */
export function docNavGroups(): NavGroup[] {
  const groups = new Map<string, NavGroup>();
  for (const doc of getIndex().docs) {
    const group = groups.get(doc.section) ?? { title: doc.section, items: [] };
    group.items.push({ href: doc.slug ? `/docs/${doc.slug}` : "/docs", title: doc.title });
    groups.set(doc.section, group);
  }
  const rank = (title: string) => {
    const i = SECTION_ORDER.indexOf(title);
    return i === -1 ? SECTION_ORDER.length : i;
  };
  return [...groups.values()]
    .sort((a, b) => rank(a.title) - rank(b.title) || a.title.localeCompare(b.title))
    .map((g) => ({ ...g, items: g.items.sort((a, b) => a.title.localeCompare(b.title)) }));
}
