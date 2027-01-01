import Link from "next/link";
import { githubCommit, siteConfig } from "@/lib/config";
import { getManifest } from "@/lib/content/store";
import { GitHubMark } from "@/components/common/GitHubMark";

const columns = [
  {
    title: "Learn",
    links: [
      { href: "/docs", label: "Documentation" },
      { href: "/tutorials", label: "Tutorials" },
      { href: "/examples", label: "Examples" },
    ],
  },
  {
    title: "Try it",
    links: [
      { href: "/playground", label: "Live playground" },
    ],
  },
  {
    title: "Project",
    links: [
      { href: siteConfig.frameworkRepo, label: "GitHub repository", external: true },
      { href: "https://pypi.org/project/ultraf-api/", label: "PyPI package", external: true },
    ],
  },
] as const;

/**
 * Site footer. Four independent blocks: brand, link columns, framework provenance and the legal bar.
 * The provenance block cites the exact framework commit the site was built from.
 */
export function SiteFooter() {
  const manifest = getManifest();
  const builtDate = manifest.builtAt.slice(0, 10);
  const year = new Date().getUTCFullYear();

  return (
    <footer className="relative mt-24 px-4 pb-8 sm:px-6">
      <div className="gradient-rule absolute inset-x-0 top-0 h-px" aria-hidden="true" />
      <div className="glass mx-auto max-w-7xl rounded-3xl p-6 sm:p-10">
        <div className="grid gap-10 md:grid-cols-[1.3fr_repeat(3,1fr)]">
          <section aria-labelledby="footer-brand" className="space-y-4">
            <h2 id="footer-brand" className="sr-only">About UltraF</h2>
            {/* eslint-disable-next-line @next/next/no-img-element -- static brand asset */}
            <img src="/brand/ultraf-logo-sm.png" alt="UltraF" width={120} height={79} className="h-12 w-auto" />
            <p className="max-w-sm text-sm text-muted">
              Documentation, tutorials and a live playground for UltraF-API, a typed Python web framework with a
              native Rust core.
            </p>
            <a
              href={siteConfig.frameworkRepo}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-11 items-center gap-2 text-sm text-cyan hover:underline"
            >
              <GitHubMark className="size-4" />
              mikel-lisam/UltraF-API
            </a>
          </section>

          {columns.map((column) => (
            <nav key={column.title} aria-label={column.title} className="space-y-3 text-sm">
              <p className="font-mono text-xs uppercase tracking-[0.16em] text-muted">{column.title}</p>
              <ul className="space-y-1">
                {column.links.map((link) => (
                  <li key={link.href}>
                    {"external" in link && link.external ? (
                      <a
                        href={link.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex min-h-9 items-center transition-colors hover:text-cyan"
                      >
                        {link.label}
                      </a>
                    ) : (
                      <Link href={link.href} className="inline-flex min-h-9 items-center transition-colors hover:text-cyan">
                        {link.label}
                      </Link>
                    )}
                  </li>
                ))}
              </ul>
            </nav>
          ))}
        </div>

        <div className="mt-10 grid gap-3 border-t border-line pt-6 text-xs text-muted sm:grid-cols-2">
          <p className="font-mono">
            Framework v{manifest.version} · commit{" "}
            <a
              href={githubCommit(manifest.ref)}
              target="_blank"
              rel="noopener noreferrer"
              className="text-cyan hover:underline"
            >
              {manifest.ref.slice(0, 12)}
            </a>{" "}
            · built {builtDate}
          </p>
          <p className="sm:text-right">
            © {year} <span className="font-medium text-fg">Nurion Dev Labs</span>. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  );
}
