import Link from "next/link";
import { FilePanel } from "@/components/glass/FilePanel";
import { SectionReveal } from "@/components/common/SectionReveal";

interface Feature {
  file: string;
  title: string;
  description: string;
  code: string;
  href: string;
}

/** Each framework capability is a glass file card linking to its doc page. Snippets are taken from the framework docs. */
const features: Feature[] = [
  {
    file: "routing.py",
    title: "Routing",
    description: "Decorator routes, typed path parameters and routers with prefixes.",
    code: '@app.get("/hello/{name}")',
    href: "/docs/routing",
  },
  {
    file: "models.py",
    title: "Validation",
    description: "Typed request models validate input before your handler runs.",
    code: "NoteCreate.model_validate(await request.json())",
    href: "/docs/validation",
  },
  {
    file: "security.py",
    title: "Security",
    description: "Password hashing, signed JWTs and auth helpers built in.",
    code: 'tokens.encode({"sub": username}, expires_in=3600)',
    href: "/docs/security",
  },
  {
    file: "database.py",
    title: "Database",
    description: "Connections, parameterised queries and startup hooks.",
    code: 'await connection.fetchone("SELECT ... WHERE id = ?", (id,))',
    href: "/docs/database",
  },
  {
    file: "studio.md",
    title: "Studio",
    description: "An embedded API engineering platform, served at /studio on your app's port.",
    code: "http://localhost:8000/studio",
    href: "/docs/studio",
  },
  {
    file: "native-runtime.md",
    title: "Native core",
    description: "A Rust runtime behind a C ABI does the heavy lifting under the Python API.",
    code: "Python ergonomics · Rust engine",
    href: "/docs/architecture/native-runtime",
  },
];

export function FeatureGrid() {
  return (
    <section aria-labelledby="features-heading" className="section-y mx-auto max-w-7xl px-4 sm:px-6">
      <SectionReveal className="mb-10 max-w-2xl space-y-3">
        <p className="font-mono text-xs tracking-[0.18em] uppercase text-cyan">Capabilities</p>
        <h2 id="features-heading" className="text-fluid-h2 font-display font-semibold text-balance">
          Everything a production API needs, in one framework.
        </h2>
      </SectionReveal>

      <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {features.map((f, i) => (
          <li key={f.file} className="list-none">
            <SectionReveal delay={i * 0.05} className="h-full">
              <FilePanel name={f.file} variant={f.file.endsWith(".md") ? "doc" : "source"} interactive className="h-full">
                <Link
                  href={f.href}
                  className="flex h-full flex-col gap-3 p-5 after:absolute after:inset-0 after:content-['']"
                >
                  <h3 className="font-display text-xl font-semibold">{f.title}</h3>
                  <p className="text-sm text-muted">{f.description}</p>
                  <code className="mt-auto rounded-lg border border-line bg-black/5 px-3 py-2 font-mono text-xs text-cyan dark:bg-white/5">
                    {f.code}
                  </code>
                </Link>
              </FilePanel>
            </SectionReveal>
          </li>
        ))}
      </ul>
    </section>
  );
}
