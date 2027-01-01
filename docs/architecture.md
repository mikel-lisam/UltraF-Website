# Architecture

This document describes how the UltraF-API website is put together. It is written for contributors who need to
change the code, not for visitors.

## Overview

The site has two parts:

1. **A static Next.js site** (App Router, static generation). Almost every page is rendered at build time.
2. **One serverless Python function**, `api/playground.py`, which runs the playground requests.

```
            build time                                   run time
  ultraf.lock ──► fetch ──► .cache/ultraf-<sha>/
                                 │
                    build-content│
                                 ▼
  content/tutorials/*.md ──► generated/  ──► Next.js static pages ──► visitors
                                                                       │
                                                       /api/playground ▼
                                                       api/playground.py
                                                       (fresh process per request,
                                                        real ultraf-api package)
```

## Content pipeline

Framework documentation and examples are never copied into this repository. They are read from the framework
source at a commit pinned in `ultraf.lock`.

| Step | File | Output |
| --- | --- | --- |
| Download the pinned archive | `scripts/fetch-framework-docs.ts` | `.cache/ultraf-<sha>/` |
| Render Markdown and code | `scripts/build-content.ts` | `generated/` (docs, examples, tutorials, manifest) |
| Read at build time | `app/lib/content/store.ts` | typed content for pages |

Rendering is done by a unified pipeline: GitHub-flavoured Markdown, heading anchors, a table of contents, and
build-time Shiki highlighting in two themes. Markdown is rendered to HTML at build time, so the site ships no
Markdown parser to the browser.

Links between framework docs are rewritten to site routes. Other links point to GitHub at the pinned commit.
Broken internal links are recorded as warnings in `generated/manifest.json`.

## Routes

| Route | Source |
| --- | --- |
| `/` | `app/page.tsx` |
| `/docs`, `/docs/[...slug]` | Framework docs from `generated/` |
| `/tutorials`, `/tutorials/[slug]` | `content/tutorials/*.md` |
| `/examples`, `/examples/[slug]` | Framework `examples/` directory |
| `/playground` | Client component that calls `/api/playground` |
| `/sitemap.xml`, `/robots.txt` | `app/sitemap.ts`, `app/robots.ts` |

## Playground

The playground is the only dynamic part of the site.

- **Client.** `app/components/playground/PlaygroundClient.tsx` provides presets, the request builder, and the
  response viewer.
- **Server.** `api/playground.py` validates the request, applies the rate limit, and runs the user's code in a
  child process. The child imports the real `ultraf` package, sends the request through its test client, and
  reports the result.
- **Limits.** Source code is capped at 16 KB. The request body is capped at 4 KB. Body size is capped at 32 KB.
  Each run has a 4-second timeout, and the child process has memory, CPU, file-size, and open-file limits.
  Clients are limited to 30 requests per minute, keyed by a hash of the client address.
- **Framework.** The function installs `ultraf-api==1.0.0` from `requirements.txt` and requires Python 3.12
  (`.python-version`).

Each playground run is independent. Nothing is stored between requests.

## Design system

The visual system is built from a small set of primitives. Use these rather than writing new styles.

| Primitive | File | Use |
| --- | --- | --- |
| `GlassPanel` | `app/components/glass/GlassPanel.tsx` | Any surface. Uses the shared glass recipe. |
| `FilePanel` | `app/components/glass/FilePanel.tsx` | Any panel that shows a file. Requires a `name` prop. |
| `GlassButton`, `GlassBadge` | `app/components/glass/` | Buttons and labels. |

Other rules:

- Every content panel shows a filename, so every panel reads as a file.
- Spacing comes from the shared `.section-y` and `.page-y` utilities in `app/globals.css`.
- Colour tokens are defined once in `app/globals.css`. Use the tokens, not raw colour values.
- Motion lives in `app/styles/animations.css`. Every animation has a reduced-motion counterpart.

## Layout and background

- `AmbientBackground` renders the fixed background: aurora light, a circuit pattern, a scan beam, and particles.
  It is decorative and has no interaction.
- `SiteHeader` shows only the UltraF logo and navigation.
- `SiteFooter` is independent of the header. It holds three groups of links (Learn, Try it, and Project) and the
  copyright line for Nurion Dev Labs.

## Tests

| Layer | Location | Command |
| --- | --- | --- |
| Content helpers (TypeScript) | `tests/unit/` | `npm test` |
| Playground (Python, standard library) | `tests/python/` | `python3 -m unittest discover -s tests/python -p "test_*.py"` |
| Types and lint | whole repo | `npm run typecheck`, `npm run lint` |

The playground tests run against the real `ultraf-api` package, not a mock.
