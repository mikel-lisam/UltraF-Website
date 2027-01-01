<p align="center">
  <img src="public/brand/ultraf-logo.png" alt="UltraF-API logo" width="220" />
</p>

<h1 align="center">UltraF-Website</h1>

<p align="center">
  The official website for <a href="https://github.com/mikel-lisam/UltraF-API">UltraF-API</a>: product overview,
  documentation, tutorials, examples, and a live playground.
</p>

<p align="center">
  <a href="LICENSE"><img alt="License: Apache-2.0" src="https://img.shields.io/badge/license-Apache--2.0-blue.svg" /></a>
  <img alt="Framework version" src="https://img.shields.io/badge/UltraF--API-v1.0.1%20(beta)-00b3d9" />
  <img alt="Node.js 22+" src="https://img.shields.io/badge/node-%E2%89%A522-339933" />
  <img alt="Python 3.12" src="https://img.shields.io/badge/python-3.12-3776AB" />
</p>

---

UltraF-API is a Python web framework with a Rust core. This repository holds the website that explains it and
runs its playground. It is a Next.js 16 application that renders the framework's own documentation and examples
at a pinned commit, so the content always matches a real, reproducible version of the source.

> **Status:** UltraF-API v1.0.1 is in beta testing. APIs may still change before a general release.

## Contents

- [Features](#features)
- [Quick start](#quick-start)
- [Configuration](#configuration)
- [How the content is built](#how-the-content-is-built)
- [Playground](#playground)
- [Project structure](#project-structure)
- [Testing and quality](#testing-and-quality)
- [Deployment](#deployment)
- [Documentation](#documentation)
- [Contributing](#contributing)
- [Security](#security)
- [License](#license)

## Features

- **Landing page** built from the framework README: capabilities, architecture, Studio, and beta status.
- **Documentation** for every framework doc page, with syntax-highlighted code, table of contents, and links
  back to the source file on GitHub.
- **Tutorials** (seven lessons, from a first route to production deployment, written for this site) and
  **examples** rendered from the framework's `examples/` directory.
- **Live playground** at `/playground`. Visitors edit a `main.py`, send a request, and see the real response
  from UltraF-API running on the server.
- **Motion you can turn off**: animations respect the operating system's reduced-motion setting.
- **Light and dark themes.**

## Quick start

**Requirements**

- Node.js 22 LTS or newer
- Python 3.12 (only needed to run the playground locally)
- Network access to `codeload.github.com` on first run (to download the pinned framework source)

```bash
git clone https://github.com/mikel-lisam/UltraF-Website.git
cd UltraF-Website
npm install
npm run dev
```

Open <http://localhost:3000>.

| Command | What it does |
| --- | --- |
| `npm run dev` | Builds content, then starts the development server on port 3000 |
| `npm run build` | Production build (runs the content pipeline first) |
| `npm run start` | Serves the production build |
| `npm run content` | Fetches the pinned framework source and regenerates `generated/` |
| `npm test` | Unit tests (Vitest) |
| `npm run typecheck` | TypeScript type check |
| `npm run lint` | ESLint |

## Configuration

Copy `.env.example` to `.env.local` to override defaults. Only placeholders are committed.

| Variable | Required | Purpose |
| --- | --- | --- |
| `NEXT_PUBLIC_SITE_URL` | No | Public URL used for canonical links, sitemap, and Open Graph tags. Defaults to `http://localhost:3000`. |
| `ULTRAF_FRAMEWORK_REF` | No | Overrides the framework commit or tag in `ultraf.lock` for one run. |
| `GITHUB_TOKEN` | No | Raises GitHub API rate limits. Not needed for archive downloads. |
| `PLAYGROUND_DEV_URL` | No | Local development only. Proxies `/api/playground` to a local Python server. See [Playground](#playground). |

## How the content is built

The framework version is pinned in [`ultraf.lock`](ultraf.lock). The pipeline is:

1. **Fetch.** `scripts/fetch-framework-docs.ts` downloads the pinned commit archive into `.cache/`. It is skipped
   when that commit is already extracted.
2. **Build.** `scripts/build-content.ts` renders the framework's `docs/` and `examples/` with GitHub-flavoured
   Markdown, Shiki syntax highlighting (light and dark themes), heading anchors, and a table of contents. It also
   renders the authored tutorials in `content/tutorials/`. Output goes to `generated/`.
3. **Link check.** Links between framework docs become site routes. Other links point to GitHub at the pinned
   commit. Broken internal links are listed in `generated/manifest.json` as warnings.
4. **Render.** Pages are statically generated from `generated/`. The footer shows the framework version and
   commit the site was built from.

To preview a different framework version, set `ULTRAF_FRAMEWORK_REF` and run `npm run content`. Update the pin by
editing `ultraf.lock` in a pull request.

`generated/` and `.cache/` are git-ignored and never committed.

## Playground

The playground runs the real `ultraf-api` package on the server. Each request:

- runs in a fresh, isolated Python process with resource limits (memory, CPU time, file size, open files);
- is limited to 4 seconds of wall-clock time, 16 KB of source code, and 30 requests per minute per client;
- returns a structured response: status, headers, body, latency, logs, and the framework name and version.

The serverless function lives in [`api/playground.py`](api/playground.py). It is deployed to Vercel as a Python
function with `vercel.json` settings. The tests for this function run with the standard library:

```bash
python3 -m venv .venv-playground && . .venv-playground/bin/activate
pip install -r requirements.txt pillow
python -m unittest discover -s tests/python -p "test_*.py"
```

For local development, run the Python server and point Next.js at it:

```bash
PLAYGROUND_DEV_URL=http://127.0.0.1:8001 npm run dev
python3 scripts/playground-dev-server.py   # in a second terminal
```

## Project structure

```
app/                       Next.js App Router pages and components
  page.tsx                 home page
  docs/                    framework documentation, rendered from the pinned source
  tutorials/               authored lessons
  examples/                framework example apps with per-file source panels
  playground/              live playground page and client
  components/              layout, hero, glass UI primitives, background, showcase
  lib/content/             content types, path helpers, and the build-time store
  styles/                  glass recipe, animations, and reduced-motion rules
api/playground.py          playground serverless function
content/tutorials/         authored Markdown tutorials
docs/                      repository documentation (see Documentation below)
public/                    static assets, including the brand logo and favicon
scripts/                   content pipeline and local playground server
tests/                     unit tests (TypeScript) and playground tests (Python)
ultraf.lock                pinned framework source
vercel.json                Vercel function settings
```

## Testing and quality

Before opening a pull request, run:

```bash
npm run typecheck
npm run lint
npm test
npm run build
python3 -m unittest discover -s tests/python -p "test_*.py"
```

All of these must pass before a pull request is merged.

## Deployment

The site is deployed to Vercel. The production deployment builds from `main`. The step-by-step guide, including
environment variables, the Python runtime, and how to verify a deployment, is in
[`docs/deployment.md`](docs/deployment.md).

## Documentation

| Document | Contents |
| --- | --- |
| [`docs/architecture.md`](docs/architecture.md) | How the site is organised: rendering, content, playground, and design system |
| [`docs/deployment.md`](docs/deployment.md) | Deploying to Vercel and verifying the playground function |
| [`docs/content-guide.md`](docs/content-guide.md) | Writing tutorials and updating the framework pin |
| [`CONTRIBUTING.md`](CONTRIBUTING.md) | How to propose and review changes |
| [`SECURITY.md`](SECURITY.md) | How to report a vulnerability |

Framework documentation (installation, routing, security, and the full API reference) is maintained in the
[UltraF-API repository](https://github.com/mikel-lisam/UltraF-API). This site displays it; it does not fork it.
Please send documentation fixes for the framework to that repository.

## Contributing

Contributions are welcome. Read [`CONTRIBUTING.md`](CONTRIBUTING.md) and our
[Code of Conduct](CODE_OF_CONDUCT.md) before you start.

## Security

Please do not report security issues in public issues. See [`SECURITY.md`](SECURITY.md) for private reporting.

## License

Copyright 2027 Nurion Dev Labs. Licensed under the [Apache License, Version 2.0](LICENSE). See [`NOTICE`](NOTICE).

UltraF-API is a separate project with its own license and repository. Framework documentation and examples shown
on this site are © their respective authors and are used under the framework's Apache-2.0 license.
