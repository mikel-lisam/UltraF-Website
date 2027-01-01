import type { Metadata } from "next";
import { DocPage } from "@/components/docs/DocPage";
import { getDoc } from "@/lib/content/store";

export function generateMetadata(): Metadata {
  const doc = getDoc("");
  return { title: doc?.title ?? "Documentation", description: doc?.description };
}

export default function DocsOverviewPage() {
  return <DocPage slug="" />;
}
