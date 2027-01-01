# Content guide

This guide explains how content reaches the site and how to change it. The website has two kinds of content.

| Kind | Source | Who edits it |
| --- | --- | --- |
| Framework docs and examples | The UltraF-API repository, at the commit in `ultraf.lock` | Framework maintainers, in their own repository |
| Website tutorials and copy | This repository (`content/tutorials/`, `app/`) | Website contributors |

## Framework documentation

Never edit framework docs in this repository. They are read at build time from the pinned commit. To fix a
framework doc:

1. Open a pull request in [UltraF-API](https://github.com/mikel-lisam/UltraF-API).
2. After it is merged, ask for the framework pin to be updated here.

## Updating the framework pin

The pin lives in `ultraf.lock`:

```json
{
  "ref": "<commit sha>",
  "version": "1.0.0",
  "package": "ultraf-api"
}
```

To update it:

1. Choose the commit. Use a tagged release where one exists.
2. Set `ref` and `version` in `ultraf.lock`. The version must match the `ultraf-api` release in `requirements.txt`.
3. Run `npm run content`. Confirm the page and example counts and check `generated/manifest.json` for new
   broken-link warnings.
4. Run `npm run build` and the tests.
5. Check the home page, docs, and playground. Only merge when the footer shows the new version and commit.

To try a pin without changing the file, set `ULTRAF_FRAMEWORK_REF` for one run.

## Tutorials

Tutorials are Markdown files in `content/tutorials/`, named with a two-digit prefix that matches `order` (`01-getting-started.md`).

Each file starts with front matter:

```markdown
---
title: Getting started
description: Install UltraF-API and run your first route.
order: 1
---

Body text in Markdown.
```

Rules for tutorial content:

- Every command and code sample must be checked against the pinned framework version.
- Do not claim a feature that the pinned framework does not have. Link to the framework docs instead.
- Use the framework's real names: the install command is `ultraf-api`, the CLI is `ultraf`, and the import is
  `from ultraf import Application`.
- Keep one idea per section. Put long reference material in the framework docs, and link to it.

## Copy on the site

Landing-page copy lives in `app/page.tsx`. Keep it tied to the framework README and docs. Do not add claims about
performance, benchmarks, customers, or timelines unless the framework documents them.

The site is in beta. Any page that describes the framework should keep the beta notice.

## Images and media

- Logo files live in `public/brand/`. The favicon files are `app/icon.png`, `app/apple-icon.png`,
  `app/favicon.ico`, and `public/favicon.png`.
- Video and image slots for real projects are in `app/components/showcase/ProjectShowcase.tsx`. Each slot has a
  `src` of `null` until a real asset is available. Add only assets you have the right to publish.
