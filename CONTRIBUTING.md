# Contributing to UltraF-Website

Thank you for helping improve the UltraF-API website. This document explains how to propose a change.

Framework bugs, framework documentation, and framework features belong in the
[UltraF-API repository](https://github.com/mikel-lisam/UltraF-API). This repository is for the website only.

## Before you start

- Search existing issues and pull requests to avoid duplicates.
- For anything larger than a small fix, open an issue first so the approach can be agreed.
- Read the [Code of Conduct](CODE_OF_CONDUCT.md).

## Development setup

See the [Quick start](README.md#quick-start) in the README. You need Node.js 22 or newer. Python 3.12 is needed only
for the playground.

## Making a change

1. Fork the repository, or create a branch if you have write access.
2. Make focused changes. One pull request should do one thing.
3. Follow the existing patterns:
   - Build panels with `GlassPanel` or `FilePanel`. Every content panel needs a filename.
   - Use the spacing utilities (`.section-y`, `.page-y`) instead of ad-hoc margins.
   - Put colour values in `app/globals.css` tokens. Do not add new hard-coded colours.
   - Wrap every animation in a reduced-motion check.
4. Add or update tests for behaviour you change.
5. Run the checks:

   ```bash
   npm run typecheck
   npm run lint
   npm test
   npm run build
   python3 -m unittest discover -s tests/python -p "test_*.py"
   ```

## Pull requests

- Use a clear title that describes the change.
- Describe what changed and why. Include screenshots for visual changes, and mention the viewport widths you checked.
- Link the issue the change resolves.
- Keep the branch up to date with `main` before requesting review.

## Commit messages

Write the subject in the imperative mood, for example `Fix hero panel size while typing`. Keep it under 72
characters. Use the body to explain why the change was needed.

## Content changes

Read the [content guide](docs/content-guide.md) before changing tutorials, copy, or the framework pin.

## Licensing of contributions

By submitting a contribution, you agree that it is licensed under the [Apache License, Version 2.0](LICENSE), the
same license as this project.
