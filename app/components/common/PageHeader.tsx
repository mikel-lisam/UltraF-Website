import type { ReactNode } from "react";

/** Page title block with an eyebrow label and optional actions. */
export function PageHeader({
  eyebrow,
  title,
  description,
  children,
}: {
  eyebrow?: string;
  title: string;
  description?: string;
  children?: ReactNode;
}) {
  return (
    <header className="reveal space-y-5">
      {eyebrow ? (
        <p className="font-mono text-xs tracking-[0.18em] uppercase text-cyan">{eyebrow}</p>
      ) : null}
      <h1 className="text-fluid-h1 font-display font-semibold text-balance">{title}</h1>
      {description ? <p className="max-w-3xl text-lg text-muted text-pretty">{description}</p> : null}
      {children ? <div className="flex flex-wrap items-center gap-3 pt-2">{children}</div> : null}
    </header>
  );
}
