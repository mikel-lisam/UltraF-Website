import { CopyEnhancer } from "@/components/common/CopyEnhancer";

/** Renders trusted, build-time Markdown HTML as a glass doc panel. */
export function Prose({ html }: { html: string }) {
  return <CopyEnhancer html={html} className="prose-ultraf" />;
}
