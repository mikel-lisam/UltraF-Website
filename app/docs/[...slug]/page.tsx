import type { Metadata } from "next";
import { DocPage } from "@/components/docs/DocPage";
import { getDoc, getIndex } from "@/lib/content/store";
import { breadcrumbJsonLd, jsonLdString, pageMetadata } from "@/lib/seo";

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
  if (!doc) return { title: "Not found" };
  return pageMetadata({
    title: doc.title,
    description: doc.description ?? `${doc.title} in the UltraF-API documentation.`,
    path: `/docs/${slug.join("/")}`,
    type: "article",
  });
}

export default async function DocsPage({ params }: { params: Promise<Params> }) {
  const { slug } = await params;
  const doc = getDoc(slug.join("/"));
  const path = `/docs/${slug.join("/")}`;
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: jsonLdString(
            breadcrumbJsonLd([
              { name: "Home", path: "/" },
              { name: "Docs", path: "/docs" },
              { name: doc?.title ?? slug.join("/"), path },
            ]),
          ),
        }}
      />
      <DocPage slug={slug.join("/")} />
    </>
  );
}
