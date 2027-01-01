# Deployment

The site is deployed to [Vercel](https://vercel.com). Production serves the `main` branch.

## Requirements

- A Vercel project linked to this repository, with the **Next.js** framework preset.
- Python 3.12 for the playground function. This is set by `.python-version` in the repository root. Do not
  change it to a version the framework does not support: `ultraf-api` 1.0.0 requires Python 3.11 or newer, and
  the Vercel build resolves the version from this file.

## Environment variables

Set these in the Vercel project under **Settings → Environment Variables**, for Production and Preview.

| Name | Value | Notes |
| --- | --- | --- |
| `NEXT_PUBLIC_SITE_URL` | Public URL of the site, for example `https://ultraf-api.vercel.app` | Used for canonical links, the sitemap, and Open Graph tags. Plain text, not secret. |

`ULTRAF_FRAMEWORK_REF` is optional. Leave it unset to build from the commit in `ultraf.lock`.

## Build settings

The defaults are correct:

- **Install command:** `npm install`
- **Build command:** `npm run build` (runs `prebuild`, which fetches the pinned framework source from GitHub)
- **Output:** Next.js default

The build needs outbound access to `codeload.github.com` to download the framework archive.

## Python function

`vercel.json` configures the playground function:

- `api/playground.py` with `maxDuration` of 10 seconds.
- Test and script files are excluded from the function bundle.

The function's dependencies come from `requirements.txt`, which pins `ultraf-api==1.0.0`.

## Deploying

1. Merge the change into `main` through a pull request.
2. Vercel builds the commit automatically. Wait for the deployment to show **Ready**.
3. Check the deployment (below).

To redeploy an existing commit, open the deployment in the Vercel dashboard and choose **Redeploy**, or create a
new deployment from `main` through the Vercel API.

## Verifying a deployment

1. **Pages.** Open `/`, `/docs`, `/tutorials`, `/examples`, and `/playground`. Each should load without errors.
2. **Health check.** `GET /api/playground` returns JSON with `status: "ok"`, the framework name, and its version.
3. **Run a request.** On `/playground`, press **Run** with the default example. The response should show status
   `200` or `201` and a JSON body.
4. **Footer.** The footer shows the framework version and the commit the site was built from.

If step 2 or 3 fails, check the function logs in the Vercel dashboard. The most common cause is a Python version
mismatch. Confirm that `.python-version` and the build log agree.

## Rollback

In the Vercel dashboard, open an earlier **Ready** deployment and choose **Promote to Production**. Fix the problem
on a branch, then merge it to `main`.
