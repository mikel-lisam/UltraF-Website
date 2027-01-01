# UltraF-Website

Marketing, documentation, tutorials, and examples for [UltraF-API](https://github.com/mikel-lisam/UltraF-API),
a Python web framework with a Rust core.

The site is a Next.js 16 app (App Router, static generation). Its docs and examples are rendered from the
framework repository at a pinned commit, so the site is a viewer over the real source rather than a copy.

## Quick start

Requirements: Node.js 22 LTS, and network access to `codeload.github.com` for the first content fetch.

```bash
npm install
npm run dev        # fetches + builds content, then starts on http://localhost:3000
npm run build      # production build (runs the content pipeline first)
npm run start      # serve the production build
npm test           # unit tests (Vitest)
npm run typecheck
npm run lint
```

## Content pipeline

The framework ref is pinned in `ultraf.lock`. `ULTRAF_FRAMEWORK_REF` overrides it for one run.

1. `scripts/fetch-framework-docs.ts` downloads the pinned commit archive into `.cache/` (skipped when already extracted).
2. `scripts/build-content.ts` renders `docs/**/*.md` and `examples/*` with GFM, Shiki dual-theme highlighting, heading anchors,
   and a table of contents. It also renders the authored tutorials in `content/tutorials/`. Output goes to `generated/`.
   - Links between framework docs become site routes. Other repo links point to GitHub at the pinned commit.
   - Broken internal links are reported as warnings in `generated/manifest.json`.
3. Pages are statically generated from `generated/`. The footer shows the framework version and commit the site was built from.

`generated/` and `.cache/` are gitignored.

## Layout

```
app/
  page.tsx                 home (hero, capabilities, provenance)
  docs/                    framework docs (overview at /docs, pages at /docs/<slug>)
  tutorials/               authored lessons (content/tutorials/*.md)
  examples/                framework example apps, with per-file source panels
  components/glass/        glass recipe primitives: GlassPanel, FilePanel, GlassButton
  components/background/   aurora, grid and noise layers
  lib/content/             types, pure path/markdown helpers, build-time store
  styles/                  glass recipe, animations, reduced-motion rules
scripts/                   content fetch + build
content/tutorials/         authored MDX-free Markdown lessons
tests/unit/                unit tests for the content helpers
```

## Deliberate deviations from the design doc

- **TypeScript 6.0.3**, not 7.1.2. `eslint-config-next@16.5.3` accepts TypeScript below 6.1, so 7.x fails to install.
- **Markdown, not MDX, for content.** Docs and tutorials are rendered by a unified pipeline at build time. Tutorials have no
  interactive components yet.
- **Not built yet:** the playground (`/api/playground`), the React Flow architecture diagram, the Studio showcase,
  the benchmarks section, the command palette, the live GitHub status panel, and the `sync:ultraf` command.
- **Fonts** come from `@fontsource-variable/*` packages (self-hosted at build), not Google Fonts directly.

## Security

- No secrets are committed. Copy `.env.example` to `.env.local` for local overrides.
- Build-time HTML comes from the pinned framework repo and is trusted. User input is never rendered as HTML.
- Security headers (`nosniff`, `X-Frame-Options: DENY`, referrer policy, permissions policy) are set in `next.config.ts`.
