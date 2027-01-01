import { Film, ImageIcon } from "lucide-react";
import { FilePanel } from "@/components/glass/FilePanel";
import { SectionReveal } from "@/components/common/SectionReveal";

/**
 * Media slots for real-world UltraF projects. Every slot is a placeholder until a
 * project owner supplies the asset. Swap `src` and `poster` when the files exist
 * under public/showcase/ (recommended: MP4 + WebM for video, WebP for images).
 */
export const SHOWCASE_VIDEO = {
  title: "Project walkthrough",
  caption: "Placeholder: a 60-second film of UltraF running a real service.",
  src: null as string | null,
  poster: null as string | null,
};

export const SHOWCASE_PROJECTS = [
  { name: "Project one", caption: "Placeholder: dashboard or product screenshot", src: null as string | null },
  { name: "Project two", caption: "Placeholder: API console or deployment view", src: null as string | null },
  { name: "Project three", caption: "Placeholder: team or customer story image", src: null as string | null },
];

function MediaSlot({ label, kind, aspect }: { label: string; kind: "video" | "image"; aspect: string }) {
  const Icon = kind === "video" ? Film : ImageIcon;
  return (
    <div
      role="img"
      aria-label={label}
      className={`relative grid ${aspect} place-items-center overflow-hidden rounded-2xl border border-dashed border-line bg-gradient-to-br from-brand/15 via-transparent to-cyan/15`}
    >
      <div className="flex flex-col items-center gap-2 px-6 text-center">
        <Icon className="size-7 text-cyan" aria-hidden="true" />
        <p className="font-mono text-xs uppercase tracking-[0.16em] text-muted">{kind} placeholder</p>
      </div>
    </div>
  );
}

/** Showcase of real-world UltraF projects: one video slot and three image slots, all placeholders. */
export function ProjectShowcase() {
  return (
    <section aria-labelledby="showcase-heading" className="section-y mx-auto max-w-7xl space-y-8 px-4 sm:px-6">
      <SectionReveal>
        <div className="max-w-2xl space-y-3">
          <p className="font-mono text-xs uppercase tracking-[0.18em] text-cyan">In the wild</p>
          <h2 id="showcase-heading" className="text-fluid-h2 font-display font-semibold text-balance">
            UltraF, running real projects
          </h2>
          <p className="text-muted">
            Case studies and footage from teams shipping on UltraF-API will appear here. The slots below are reserved.
          </p>
        </div>
      </SectionReveal>

      <SectionReveal>
        <FilePanel name="showcase/walkthrough.mp4" variant="doc">
          <div className="grid gap-4 p-4 sm:p-6">
            <MediaSlot label={SHOWCASE_VIDEO.title} kind="video" aspect="aspect-video w-full" />
            <p className="text-sm text-muted">{SHOWCASE_VIDEO.caption}</p>
          </div>
        </FilePanel>
      </SectionReveal>

      <div className="grid gap-5 md:grid-cols-3">
        {SHOWCASE_PROJECTS.map((project, i) => (
          <SectionReveal key={project.name} delay={i * 0.06} className="h-full">
            <FilePanel name={`showcase/project-${i + 1}.webp`} variant="doc" interactive className="h-full">
              <div className="flex h-full flex-col gap-3 p-4">
                <MediaSlot label={project.name} kind="image" aspect="aspect-[4/3] w-full" />
                <p className="font-display font-semibold">{project.name}</p>
                <p className="text-sm text-muted">{project.caption}</p>
              </div>
            </FilePanel>
          </SectionReveal>
        ))}
      </div>
    </section>
  );
}
