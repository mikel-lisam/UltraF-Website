import type { Metadata } from "next";
import Link from "next/link";
import { FilePanel } from "@/components/glass/FilePanel";

export const metadata: Metadata = {
  title: "Page not found",
  robots: { index: false, follow: true },
};

export default function NotFound() {
  return (
    <div className="mx-auto flex max-w-2xl flex-col items-center gap-8 px-4 py-24 text-center">
      <FilePanel name="404.md" variant="doc" className="w-full" bodyClassName="space-y-4 p-8">
        <p className="font-mono text-sm text-cyan">404</p>
        <h1 className="text-fluid-h2 font-display font-semibold">This file is not in the repository.</h1>
        <p className="text-muted">The page may have moved, or the link may be out of date.</p>
        <div className="flex flex-wrap justify-center gap-3 pt-2">
          <Link href="/" className="glass-btn glass-btn--primary">
            Home
          </Link>
          <Link href="/docs" className="glass-btn">
            Documentation
          </Link>
        </div>
      </FilePanel>
    </div>
  );
}
