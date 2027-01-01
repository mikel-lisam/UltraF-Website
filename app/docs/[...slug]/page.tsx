import type { Metadata } from "next";
import { DocPage } from "@/components/docs/DocPage";
import { getDoc, getIndex } from "@/lib/content/store";

type Params = { slug: string[] };

export const dynamicParams = false;

/** One static page per docs file (the overview lives at /docs). */
export function generateStaticParams(): Params[] {
  return getIndex()
    .docs.filter((d) => d.slug !== "")
    .map((d) => ({ slug: d.slug.split("/") }));
}

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const { slug } = await params;
  const doc = getDoc(slug.join("/"));
  return { title: doc?.title, description: doc?.description };
}

export default async function DocsPage({ params }: { params: Promise<Params> }) {
  const { slug } = await params;
  return <DocPage slug={slug.join("/")} />;
}
