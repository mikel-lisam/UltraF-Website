import { ArrowRight, Sparkles } from "lucide-react";
import { readFileSync } from "node:fs";
import path from "node:path";
import { GlassButton } from "@/components/glass/GlassButton";
import { FilePanel } from "@/components/glass/FilePanel";
import { GlassBadge } from "@/components/glass/GlassBadge";
import { HeroTerminal } from "./HeroTerminal";
import { TypewriterCode } from "./TypewriterCode";
import { getManifest } from "@/lib/content/store";
import { highlightCode } from "@/lib/content/markdown";

/** Home hero. The snippet is the real framework `examples/hello-world/main.py`, read at build time. */
export async function Hero() {
  const manifest = getManifest();
  const code = readFileSync(
    path.join(process.cwd(), ".cache", `ultraf-${manifest.ref}`, "examples", "hello-world", "main.py"),
    "utf8",
  ).replace(/\n$/, "");
  const html = await highlightCode(code, "python");

  return (
    <section className="relative mx-auto grid max-w-7xl items-center gap-12 px-4 pt-14 pb-16 sm:px-6 lg:grid-cols-[1.05fr_1fr] lg:pt-24">
      <div className="space-y-7">
        <GlassBadge className="reveal text-cyan">
          <Sparkles className="size-3" aria-hidden="true" />
          UltraF v{manifest.version} · Beta · Python + Rust core
        </GlassBadge>

        <h1 className="reveal reveal-delay-1 text-fluid-hero font-display font-semibold text-balance">
          <span className="text-gradient">Maximum capability.</span>
          <br />
          Minimum complexity.
        </h1>

        <p className="reveal reveal-delay-2 max-w-xl text-lg text-muted text-pretty sm:text-xl">
          Write clean, typed Python. UltraF runs it on a compiled Rust runtime, with validation, security, and a built-in
          studio in the box.
        </p>

        <div className="reveal reveal-delay-3 flex flex-wrap gap-3">
          <GlassButton href="/docs/getting-started" variant="primary">
            Get started <ArrowRight className="size-4" aria-hidden="true" />
          </GlassButton>
          <GlassButton href="/tutorials">Follow the tutorials</GlassButton>
        </div>
      </div>

      <div className="reveal reveal-delay-2 relative min-w-0 space-y-4">
        <FilePanel name="main.py" interactive bodyClassName="overflow-x-auto">
          <TypewriterCode code={code} html={html} />
        </FilePanel>
        <HeroTerminal />
      </div>
    </section>
  );
}
