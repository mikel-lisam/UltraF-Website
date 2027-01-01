import { ArrowRight, BookOpen, Code2, Gauge, Layers, Lock, Plug, ShieldCheck, Workflow, Database, Activity, Box, Terminal } from "lucide-react";
import { Hero } from "@/components/hero/Hero";
import { FeatureGrid } from "@/components/features/FeatureGrid";
import { GlassButton } from "@/components/glass/GlassButton";
import { FilePanel } from "@/components/glass/FilePanel";
import { SectionReveal } from "@/components/common/SectionReveal";
import { GitHubMark } from "@/components/common/GitHubMark";
import { ProjectShowcase } from "@/components/showcase/ProjectShowcase";
import { siteConfig, FRAMEWORK_REPO } from "@/lib/config";
import { getIndex, getManifest } from "@/lib/content/store";

/** Install command from docs/installation.md at the pinned framework ref (PyPI package name). */
const INSTALL = "pip install ultraf-api";

/** Minimal app, taken from the framework README. */
const MINIMAL_APP = `from ultraf import Application, get

app = Application()

@app.get("/hello")
def hello():
    return {"message": "Hello from UltraF"}`;

const CAPABILITIES = [
  { icon: Workflow, file: "routing.py", title: "Routing engine", body: "Decorator routes, path parameters, converters, route groups and versioning.", href: "/docs/routing" },
  { icon: ShieldCheck, file: "models.py", title: "Validation & serialization", body: "Pydantic-compatible models with typed fields and validators.", href: "/docs/validation" },
  { icon: Layers, file: "middleware.py", title: "Middleware", body: "A composable pipeline for request and response interception.", href: "/docs/middleware" },
  { icon: Box, file: "dependencies.py", title: "Dependency injection", body: "Scope-aware injection, overrides and cleanup handlers.", href: "/docs/dependency-injection" },
  { icon: Lock, file: "security.py", title: "Security", body: "JWT, OAuth2, OIDC, API keys and sessions, plus CSRF, CORS, rate limiting, SSRF protection and secret redaction.", href: "/docs/security" },
  { icon: Gauge, file: "background.py", title: "Background processing", body: "Scheduled tasks, retries, dead-letter queues and worker isolation.", href: "/docs/background-tasks" },
  { icon: Database, file: "database.py", title: "Database layer", body: "SQLite, PostgreSQL and MySQL, async drivers, migrations and transactions.", href: "/docs/database" },
  { icon: Activity, file: "observability.py", title: "Observability", body: "Structured logging, metrics, tracing, health probes and profiling.", href: "/docs/logging" },
  { icon: Code2, file: "openapi.py", title: "OpenAPI", body: "Automatic schema generation with examples and security schemes.", href: "/docs/api-reference/application" },
  { icon: Plug, file: "interfaces.py", title: "ASGI & WSGI", body: "Full adapters, so you can run on Uvicorn or behind any ASGI or WSGI server.", href: "/docs/installation" },
] as const;

/** Strengths, each verified against the framework repository at the pinned commit. */
const STRENGTHS = [
  { icon: Gauge, file: "runtime.md", title: "Native Rust runtime", body: "Request handling runs on a native Rust runtime behind a C ABI bridge. Your handlers stay plain Python." },
  { icon: Lock, file: "security.py", title: "Security built in", body: "18 security modules ship in the box: JWT, OAuth2, OIDC, API keys, sessions, CSRF, CORS, rate limiting, an SSRF guard, trusted hosts, secret management and audit logging." },
  { icon: Workflow, file: "background.py", title: "Background work, no extra service", body: "A Go worker service runs scheduled tasks, retries and dead-letter queues." },
  { icon: Activity, file: "observability.py", title: "Observability from day one", body: "Structured logging, metrics, tracing, health probes, profiling and correlation IDs are included." },
  { icon: Code2, file: "studio.md", title: "Studio included", body: "An API explorer, client, collections, test center and performance lab are served at /studio by your app." },
  { icon: Box, file: "deploy.yaml", title: "Six deployment targets", body: "Ready configs for Docker, Kubernetes, Cloud Run, Fly, Render and systemd." },
  { icon: Terminal, file: "cli.sh", title: "One CLI, one style", body: "Eleven commands, including dev, run, routes, test, doctor, security and benchmark, with the same decorator and injection style across every layer." },
  { icon: Layers, file: "benchmarks/", title: "Benchmarked in the repo", body: "Thirteen benchmark scenarios ship with the framework and run with ultraf benchmark." },
] as const;

const STUDIO = [
  ["API Explorer", "Auto-discovered route registry with grouping, search and one-click request loading."],
  ["API Client", "Full HTTP request builder with native and browser execution modes."],
  ["Collections", "Organise, export and import reusable request collections."],
  ["Test Center", "Visual API tests with assertions, chaining and unified reporting."],
  ["Performance Lab", "Concurrency-bounded load tests with p50, p95 and p99 latency and throughput."],
  ["Realtime Lab", "WebSocket connection testing with live message inspection."],
  ["Observatory", "Application logs, execution events and request timeline diagnostics."],
  ["Workspace persistence", "SQLite-backed storage with backup and restore."],
] as const;

const ARCHITECTURE = [
  ["Application core", "Python", "Decorators, routing, middleware, DI, validation, serialization"],
  ["Runtime", "Rust (native)", "High-performance request handling through a C ABI bridge"],
  ["Background worker", "Go", "Isolated, durable background task processing"],
  ["Studio", "Python backend + React UI", "Embedded API engineering environment"],
  ["Interfaces", "ASGI / WSGI", "Run on Uvicorn, or behind any ASGI/WSGI server"],
] as const;

export default async function HomePage() {
  const manifest = getManifest();
  const { tutorials, examples } = getIndex();

  return (
    <>
      <Hero />

      <section aria-label="Beta notice" className="mx-auto -mt-8 max-w-7xl px-4 sm:px-6">
        <SectionReveal>
          <div role="note" className="glass flex flex-col gap-2 rounded-2xl border border-cyan/30 p-4 text-sm sm:flex-row sm:items-center sm:gap-4">
            <span className="font-mono text-xs uppercase tracking-[0.16em] text-cyan">Beta testing</span>
            <p className="text-muted">
              UltraF v{manifest.version} is in beta testing. APIs may still change before a general release. Report issues on{" "}
              <a href={`${siteConfig.frameworkRepo}/issues`} target="_blank" rel="noopener noreferrer" className="text-cyan underline-offset-4 hover:underline">
                GitHub
              </a>
              .
            </p>
          </div>
        </SectionReveal>
      </section>

      <section aria-labelledby="install-heading" className="section-y mx-auto max-w-7xl space-y-8 px-4 sm:px-6">
        <SectionReveal>
          <div className="max-w-2xl space-y-3">
            <p className="font-mono text-xs uppercase tracking-[0.18em] text-cyan">Get started</p>
            <h2 id="install-heading" className="text-fluid-h2 font-display font-semibold text-balance">
              Install it, write a route, run it
            </h2>
            <p className="text-muted">
              UltraF-API needs Python 3.11 or newer. Install the package, then start the development server with live
              reload. The Studio is served at <span className="font-mono text-fg">/studio</span> on the same port.
            </p>
          </div>
        </SectionReveal>
        <div className="grid gap-5 lg:grid-cols-2">
          <SectionReveal>
            <FilePanel name="install.sh" variant="source" className="h-full">
              <pre className="overflow-x-auto p-5 font-mono text-sm leading-7">
                <span className="text-success">$</span> {INSTALL}
                {"\n"}
                <span className="text-success">$</span> ultraf dev main.py:app --reload
              </pre>
            </FilePanel>
          </SectionReveal>
          <SectionReveal delay={0.08}>
            <FilePanel name="main.py" variant="source" className="h-full">
              <pre className="overflow-x-auto p-5 font-mono text-sm leading-6 text-fg">{MINIMAL_APP}</pre>
            </FilePanel>
          </SectionReveal>
        </div>
      </section>

      <section aria-label="Source of truth" className="section-y mx-auto max-w-7xl px-4 sm:px-6">
        <SectionReveal>
          <FilePanel name="ultraf.lock" variant="doc" bodyClassName="grid gap-4 p-5 sm:grid-cols-[1fr_auto] sm:items-center sm:p-6">
            <p className="text-pretty text-muted">
              Every doc and example on this site is rendered from the UltraF-API repository at a pinned commit.
              The site is a viewer over the real source, not a copy of it. Tutorials are written for this site.
            </p>
            <dl className="grid grid-cols-2 gap-x-6 gap-y-1 font-mono text-sm sm:text-right">
              <dt className="text-muted">package</dt>
              <dd>{manifest.package}</dd>
              <dt className="text-muted">version</dt>
              <dd>v{manifest.version}</dd>
              <dt className="text-muted">ref</dt>
              <dd className="text-cyan">{manifest.ref.slice(0, 12)}</dd>
              <dt className="text-muted">docs</dt>
              <dd>{manifest.counts.docs}</dd>
              <dt className="text-muted">examples</dt>
              <dd>{examples.length}</dd>
            </dl>
          </FilePanel>
        </SectionReveal>
      </section>

      <section aria-labelledby="capabilities-heading" className="section-y mx-auto max-w-7xl space-y-8 px-4 sm:px-6">
        <SectionReveal>
          <div className="max-w-2xl space-y-3">
            <p className="font-mono text-xs uppercase tracking-[0.18em] text-cyan">Core capabilities</p>
            <h2 id="capabilities-heading" className="text-fluid-h2 font-display font-semibold text-balance">
              Everything a production API needs, in one framework
            </h2>
            <p className="text-muted">
              Routing, validation, security, background work, databases and observability share one consistent, discoverable API.
            </p>
          </div>
        </SectionReveal>
        <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {CAPABILITIES.map((c, i) => {
            const Icon = c.icon;
            return (
              <li key={c.file} className="list-none">
                <SectionReveal delay={(i % 3) * 0.05} className="h-full">
                  <FilePanel name={c.file} variant="source" interactive className="h-full">
                    <a href={c.href} className="flex h-full flex-col gap-3 p-6">
                      <Icon className="size-5 text-cyan" aria-hidden="true" />
                      <h3 className="font-display text-lg font-semibold">{c.title}</h3>
                      <p className="text-sm text-muted">{c.body}</p>
                    </a>
                  </FilePanel>
                </SectionReveal>
              </li>
            );
          })}
        </ul>
      </section>

      <FeatureGrid />

      <section aria-labelledby="studio-heading" className="section-y mx-auto max-w-7xl space-y-8 px-4 sm:px-6">
        <SectionReveal>
          <div className="max-w-2xl space-y-3">
            <p className="font-mono text-xs uppercase tracking-[0.18em] text-cyan">UltraF Studio</p>
            <h2 id="studio-heading" className="text-fluid-h2 font-display font-semibold text-balance">
              An API workbench built into your app
            </h2>
            <p className="text-muted">
              The Studio is bundled with the framework. It needs no separate install and runs on the same host and port as your application.
            </p>
          </div>
        </SectionReveal>
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {STUDIO.map(([title, body]) => (
            <li key={title} className="list-none">
              <SectionReveal className="h-full">
                <div className="glass h-full rounded-2xl p-5">
                  <h3 className="font-display font-semibold">{title}</h3>
                  <p className="mt-2 text-sm text-muted">{body}</p>
                </div>
              </SectionReveal>
            </li>
          ))}
        </ul>
        <SectionReveal>
          <div className="flex flex-wrap gap-3">
            <GlassButton href="/docs/studio">Studio guide</GlassButton>
            <GlassButton href="/docs/studio-api-explorer">API Explorer</GlassButton>
          </div>
        </SectionReveal>
      </section>

      <section aria-labelledby="arch-heading" className="section-y mx-auto max-w-7xl space-y-8 px-4 sm:px-6">
        <SectionReveal>
          <div className="max-w-2xl space-y-3">
            <p className="font-mono text-xs uppercase tracking-[0.18em] text-cyan">Architecture</p>
            <h2 id="arch-heading" className="text-fluid-h2 font-display font-semibold text-balance">
              Python you write, Rust where speed matters
            </h2>
          </div>
        </SectionReveal>
        <SectionReveal>
          <FilePanel name="architecture.md" variant="doc">
            <div className="overflow-x-auto p-5 sm:p-6">
              <table className="w-full min-w-[32rem] text-left text-sm">
                <thead className="font-mono text-xs uppercase tracking-wider text-muted">
                  <tr>
                    <th className="py-2 pr-4 font-medium">Layer</th>
                    <th className="py-2 pr-4 font-medium">Technology</th>
                    <th className="py-2 font-medium">Purpose</th>
                  </tr>
                </thead>
                <tbody>
                  {ARCHITECTURE.map(([layer, tech, purpose]) => (
                    <tr key={layer} className="border-t border-line">
                      <td className="py-3 pr-4 font-medium">{layer}</td>
                      <td className="py-3 pr-4 text-cyan">{tech}</td>
                      <td className="py-3 text-muted">{purpose}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </FilePanel>
        </SectionReveal>
      </section>

      <section aria-labelledby="quality-heading" className="section-y mx-auto grid max-w-7xl gap-5 px-4 sm:px-6 md:grid-cols-3">
        <SectionReveal className="h-full">
          <FilePanel name="health.py" variant="source" className="h-full">
            <div className="flex h-full flex-col gap-3 p-6">
              <h2 id="quality-heading" className="font-display text-lg font-semibold">Production health probes</h2>
              <p className="text-sm text-muted">
                <span className="font-mono text-cyan">/health/live</span> and <span className="font-mono text-cyan">/health/ready</span> work with no configuration. Add your own readiness checks for dependency-aware reporting.
              </p>
            </div>
          </FilePanel>
        </SectionReveal>
        <SectionReveal delay={0.06} className="h-full">
          <FilePanel name="tests/" variant="source" className="h-full">
            <div className="flex h-full flex-col gap-3 p-6">
              <h3 className="font-display text-lg font-semibold">Tested at every layer</h3>
              <p className="text-sm text-muted">
                182 Python tests across 86 test files, covering unit, integration, security, deployment and conformance.
              </p>
            </div>
          </FilePanel>
        </SectionReveal>
        <SectionReveal delay={0.12} className="h-full">
          <FilePanel name="license.txt" variant="doc" className="h-full">
            <div className="flex h-full flex-col gap-3 p-6">
              <h3 className="font-display text-lg font-semibold">Open source</h3>
              <p className="text-sm text-muted">
                Released under the Apache License 2.0. Founded by Edusei Mikel Lisamba under Nurion Dev Labs.
              </p>
            </div>
          </FilePanel>
        </SectionReveal>
      </section>

      <section aria-labelledby="paths-heading" className="section-y mx-auto grid max-w-7xl gap-5 px-4 sm:px-6 md:grid-cols-2">
        <SectionReveal className="h-full">
          <FilePanel name="getting-started.md" variant="doc" interactive className="h-full">
            <div className="flex h-full flex-col gap-4 p-6 sm:p-8">
              <BookOpen className="size-6 text-cyan" aria-hidden="true" />
              <h2 id="paths-heading" className="text-fluid-h2 font-display font-semibold">Read the docs</h2>
              <p className="text-muted">
                Installation, routing, security, database, deployment and the full API reference. Each page links back to its source file.
              </p>
              <div className="mt-auto pt-2">
                <GlassButton href="/docs" variant="primary">
                  Open documentation <ArrowRight className="size-4" aria-hidden="true" />
                </GlassButton>
              </div>
            </div>
          </FilePanel>
        </SectionReveal>

        <SectionReveal delay={0.08} className="h-full">
          <FilePanel name="examples/" variant="source" interactive className="h-full">
            <div className="flex h-full flex-col gap-4 p-6 sm:p-8">
              <Code2 className="size-6 text-aurora" aria-hidden="true" />
              <h2 className="text-fluid-h2 font-display font-semibold">
                {tutorials.length} lessons · {examples.length} examples
              </h2>
              <p className="text-muted">
                Follow the learning path from a first route to a production deployment, or browse the framework&apos;s own example apps file by file.
              </p>
              <div className="mt-auto flex flex-wrap gap-3 pt-2">
                <GlassButton href="/tutorials">Tutorials</GlassButton>
                <GlassButton href="/examples">Examples</GlassButton>
              </div>
            </div>
          </FilePanel>
        </SectionReveal>
      </section>

      <section aria-labelledby="why-heading" className="section-y mx-auto max-w-7xl space-y-8 px-4 sm:px-6">
        <SectionReveal>
          <div className="max-w-2xl space-y-3">
            <p className="font-mono text-xs uppercase tracking-[0.18em] text-cyan">Why developers choose UltraF</p>
            <h2 id="why-heading" className="text-fluid-h2 font-display font-semibold text-balance">
              Maximum capability. Minimum assembly.
            </h2>
            <p className="text-muted">
              Most production APIs are built from many separate packages. UltraF ships the pieces together, as one
              framework with one consistent style.
            </p>
          </div>
        </SectionReveal>
        <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {STRENGTHS.map((item, i) => {
            const Icon = item.icon;
            return (
              <li key={item.file} className="list-none">
                <SectionReveal delay={(i % 3) * 0.05} className="h-full">
                  <FilePanel name={item.file} variant="doc" interactive className="h-full">
                    <div className="flex h-full flex-col gap-3 p-6">
                      <Icon className="size-5 text-cyan" aria-hidden="true" />
                      <h3 className="font-display text-lg font-semibold">{item.title}</h3>
                      <p className="text-sm text-muted">{item.body}</p>
                    </div>
                  </FilePanel>
                </SectionReveal>
              </li>
            );
          })}
        </ul>
      </section>

      <section aria-labelledby="play-heading" className="section-y mx-auto max-w-7xl px-4 sm:px-6">
        <SectionReveal>
          <FilePanel name="playground.py" variant="source" interactive>
            <div className="flex flex-col items-start justify-between gap-6 p-6 sm:flex-row sm:items-center sm:p-10">
              <div className="max-w-xl space-y-3">
                <h2 id="play-heading" className="text-fluid-h2 font-display font-semibold text-balance">
                  Write it, then run it, in your browser
                </h2>
                <p className="text-muted">
                  The live playground runs your app on the real framework. Change a route, send a request, read the response and the logs.
                </p>
              </div>
              <GlassButton href="/playground" variant="primary">
                Open the playground <ArrowRight className="size-4" aria-hidden="true" />
              </GlassButton>
            </div>
          </FilePanel>
        </SectionReveal>
      </section>

      <ProjectShowcase />

      <section className="section-y mx-auto max-w-7xl px-4 sm:px-6">
        <SectionReveal>
          <div className="glass flex flex-col items-start justify-between gap-4 rounded-3xl p-6 sm:flex-row sm:items-center sm:p-8">
            <div className="space-y-1">
              <p className="font-display text-xl font-semibold">Start building with UltraF {manifest.version}</p>
              <p className="font-mono text-sm text-muted">{INSTALL}</p>
            </div>
            <div className="flex flex-wrap gap-3">
              <GlassButton href={siteConfig.frameworkRepo} external>
                <GitHubMark className="size-4" /> {FRAMEWORK_REPO}
              </GlassButton>
              <GlassButton href={siteConfig.pypi} external>
                PyPI
              </GlassButton>
            </div>
          </div>
        </SectionReveal>
      </section>
    </>
  );
}
