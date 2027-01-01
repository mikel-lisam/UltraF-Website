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

## Bot and crawler protection

The site has three layers of crawler control. Each one catches different traffic, so keep all three.

| Layer | Where | What it does | Limits |
| --- | --- | --- | --- |
| `robots.txt` | `app/robots.ts` | Allows only Googlebot and Googlebot-Image. Everything else is disallowed. | Honoured by well-behaved bots only. |
| Request filter | `proxy.ts`, `app/lib/crawler-policy.ts` | Returns 403 to missing user agents, search and AI crawlers, SEO crawlers, scraping tools, headless browsers, and generic bots. Link-preview bots, curl, and wget are allowed. | Relies on the user-agent header, which a client can fake. |
| Temporary ban | `app/lib/ban-list.ts` | After 5 refused requests from one client within 10 minutes, that client gets 403 on everything for 24 hours. Clients are keyed by a hash of their address. | Kept in memory per server instance, so it resets on restart and does not span instances. |
| Vercel Firewall | Vercel dashboard, project **Firewall** | Platform rules: bot protection, managed AI-bot rules, custom rules, and rate limits. Runs before the site code. | Set in the dashboard, not in this repository. |

The request filter and ban list are unit-tested (`npm test`). Run these checks after a deployment:

```bash
curl -I -A "Googlebot/2.1" https://ultraf-api.vercel.app/docs          # expect 200
curl -I -A "GPTBot/1.2" https://ultraf-api.vercel.app/docs             # expect 403
curl -I -A "python-requests/2.31" https://ultraf-api.vercel.app/docs   # expect 403
curl -I -A "" https://ultraf-api.vercel.app/docs                       # expect 403
curl -I -A "Twitterbot/1.0" https://ultraf-api.vercel.app/docs        # expect 200
curl -I -A "curl/8.5.0" https://ultraf-api.vercel.app/docs            # expect 200
```

### Recommended Vercel Firewall settings

Open the project in the Vercel dashboard and go to **Firewall**. The option names can change, so look for
the equivalent if they differ:

1. **Bot protection.** Turn on bot management. Use the challenge or block mode for likely-automated traffic.
2. **AI bots.** Turn on the managed AI-bot ruleset and set it to block.
3. **Ban persistent offenders by IP.** Add an IP block rule in the Firewall for any address that keeps appearing in
   the logs with blocked requests. This ban holds across every server instance, which the in-app ban list cannot do.
4. **Custom rule: rate limit.** Limit `/api/playground` and `/playground` per IP. The function already enforces
   30 requests per minute per client, so this rule stops abuse before it reaches the function.
5. **Custom rule: known scrapers.** Block a user agent that contains `scrapy`, `python-requests`, `httpx`, or
   `headless` on all paths, if your traffic data shows they reach the site.
6. **Verified bots.** Keep Google's verified bots allowed. Do not add a rule that blocks by IP range for Google.

Changes in the Firewall apply without a redeploy. Record each change in the pull request that explains why it was made.

### Known gaps

- A client that sends a Googlebot user agent passes the request filter. Verifying Googlebot needs a reverse DNS
  check or Google's published IP ranges, which the build cannot fetch from this environment. Vercel's verified-bot
  handling in the Firewall is the practical control for this.
- Browser automation that sends a normal browser user agent can only be told apart by behaviour, such as a
  JavaScript challenge. The Firewall's bot protection covers this.
- The in-app ban list is per instance. A banned client can still reach an instance that has not seen its strikes,
  which is why the Firewall IP rules above matter.
- Public documentation can always be read by a person or a tool that renders pages. These controls reduce
  automated bulk collection. They do not make public content private.
