import Link from "next/link";
import { FRAMEWORK_REPO, githubCommit, siteConfig } from "@/lib/config";
import { getManifest } from "@/lib/content/store";
import { GitHubMark } from "@/components/common/GitHubMark";

/** Footer with links and build provenance. The provenance line cites the exact framework commit the site was built from. */
export function SiteFooter() {
  const manifest = getManifest();
  const builtDate = manifest.builtAt.slice(0, 10);

  return (
    <footer className="relative mt-24 px-4 pb-10 sm:px-6">
      <div className="gradient-rule absolute inset-x-0 top-0 h-px" aria-hidden="true" />
      <div className="glass mx-auto grid max-w-7xl gap-8 rounded-3xl p-6 sm:p-8 md:grid-cols-[1.4fr_1fr_1fr]">
        <div className="space-y-3">
          <p className="font-display text-xl font-semibold">{siteConfig.name}</p>
          <p className="max-w-md text-sm text-muted">
            Built on UltraF-API, a Python framework with a Rust core. Every doc, example, and snippet here is rendered
            from the framework source.
          </p>
          <a
            href={siteConfig.frameworkRepo}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-11 items-center gap-2 text-sm text-cyan hover:underline"
          >
            <GitHubMark className="size-4" />
            {FRAMEWORK_REPO}
          </a>
        </div>

        <nav aria-label="Footer" className="space-y-2 text-sm">
          <p className="font-mono text-xs uppercase tracking-[0.16em] text-muted">Explore</p>
          <ul className="space-y-1">
            {siteConfig.nav.map((item) => (
              <li key={item.href}>
                <Link href={item.href} className="inline-flex min-h-9 items-center hover:text-cyan">
                  {item.label}
                </Link>
              </li>
            ))}
            <li>
              <a href={siteConfig.pypi} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-9 items-center hover:text-cyan">
                PyPI
              </a>
            </li>
          </ul>
        </nav>

        <div className="space-y-2 text-sm">
          <p className="font-mono text-xs uppercase tracking-[0.16em] text-muted">Provenance</p>
          <p className="text-muted">
            Framework <span className="font-mono text-fg">v{manifest.version}</span>
          </p>
          <p className="text-muted">
            Commit{" "}
            <a
              href={githubCommit(manifest.ref)}
              target="_blank"
              rel="noopener noreferrer"
              className="font-mono text-cyan hover:underline"
            >
              {manifest.ref.slice(0, 12)}
            </a>
          </p>
          <p className="text-muted">Built {builtDate}</p>
        </div>
      </div>
    </footer>
  );
}
