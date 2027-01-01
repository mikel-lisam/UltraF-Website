import type { Metadata } from "next";
import { DocPage } from "@/components/docs/DocPage";
import { getDoc } from "@/lib/content/store";
import { pageMetadata } from "@/lib/seo";

export function generateMetadata(): Metadata {
  const doc = getDoc("");
  return pageMetadata({
    title: doc?.title ?? "Documentation",
    description: doc?.description ?? "Documentation for UltraF-API, the Python web framework with a Rust core.",
    path: "/docs",
  });
}

export default function DocsOverviewPage() {
  return <DocPage slug="" />;
}
