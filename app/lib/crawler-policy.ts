/**
 * User-agent policy for the site. Used by proxy.ts. Pure functions, so it can be unit tested.
 *
 * Order of checks:
 *   1. Missing user agent                      -> block
 *   2. Google's search crawlers                -> allow
 *   3. Link-preview bots (social sharing)      -> allow (they read metadata, not content)
 *   4. Known search, AI and SEO crawlers       -> block
 *   5. Scraping tools, HTTP libraries, headless browsers, and generic bots -> block
 *   6. Everything else (ordinary browsers, curl, wget) -> allow
 *
 * A user agent is a claim, not proof. Anyone can send "Googlebot" in a header. Edge
 * protection for real abuse belongs in the Vercel Firewall (see docs/deployment.md).
 */

export type CrawlerVerdict = { allow: true; reason: string } | { allow: false; reason: string };

/** Google's crawlers and fetchers that Search relies on. */
const GOOGLE_CRAWLERS = [/googlebot/i, /google-inspectiontool/i, /storebot-google/i, /adsbot-google/i, /google-read-aloud/i];

/** Bots that fetch a page only to build a link preview. They are allowed so shared links keep their images. */
const LINK_PREVIEW_BOTS = [
  /facebookexternalhit/i,
  /facebot/i,
  /twitterbot/i,
  /linkedinbot/i,
  /slackbot/i,
  /slack-imgproxy/i,
  /discordbot/i,
  /whatsapp/i,
  /telegrambot/i,
  /skypeuripreview/i,
];

/** Search engines other than Google, AI training and retrieval crawlers, and SEO or data-harvesting crawlers. */
const NAMED_CRAWLERS = [
  // Search engines other than Google
  /bingbot/i, /msnbot/i, /yandex/i, /baiduspider/i, /duckduckbot/i, /slurp/i, /sogou/i, /seznambot/i,
  /naverbot/i, /yeti\//i, /applebot/i, /ia_archiver/i, /archive\.org_bot/i, /teoma/i, /exabot/i,
  // AI training and retrieval crawlers
  /gptbot/i, /chatgpt-user/i, /oai-searchbot/i, /claudebot/i, /claude-web/i, /anthropic-ai/i,
  /perplexitybot/i, /perplexity-user/i, /ccbot/i, /bytespider/i, /amazonbot/i, /cohere-ai/i,
  /meta-externalagent/i, /meta-webindexer/i, /diffbot/i, /omgili/i, /ai2bot/i, /imagesiftbot/i,
  /timpibot/i, /youbot/i, /velenpublicwebcrawler/i, /friendlycrawler/i, /webzio/i,
  // SEO and data-harvesting crawlers
  /ahrefsbot/i, /ahrefssiteaudit/i, /semrushbot/i, /mj12bot/i, /dotbot/i, /petalbot/i, /blexbot/i,
  /dataforseo/i, /serpstat/i, /rogerbot/i, /zoominfobot/i, /megaindex/i, /barkrowler/i, /seokicks/i,
  /sistrix/i, /linkfluence/i, /brightbot/i, /coccocbot/i, /heritrix/i, /nutch/i,
];

/** Scraping frameworks, HTTP client libraries, headless browsers and automation tools. */
const TOOL_TOKENS = [
  "scrapy", "python-requests", "python-urllib", "aiohttp", "httpx", "go-http-client", "okhttp",
  "apache-httpclient", "java/", "libwww", "lwp-", "node-fetch", "axios", "undici",
  "httpclient", "mechanize", "headlesschrome", "headless", "phantomjs", "puppeteer", "playwright",
  "selenium", "chromedriver", "httrack", "crawler", "spider", "scraper", "harvest",
];

/** Generic bot marker: "bot" not followed by a letter, so "SomeNewBot/1.0", "Bot/2.0" and "bot;" all match. */
const GENERIC_BOT = /bot(?![a-z])/i;

export function evaluateUserAgent(userAgent: string | null | undefined): CrawlerVerdict {
  const ua = (userAgent ?? "").trim();
  if (!ua) return { allow: false, reason: "missing user agent" };

  if (GOOGLE_CRAWLERS.some((re) => re.test(ua))) return { allow: true, reason: "google crawler" };
  if (LINK_PREVIEW_BOTS.some((re) => re.test(ua))) return { allow: true, reason: "link preview" };

  if (NAMED_CRAWLERS.some((re) => re.test(ua))) return { allow: false, reason: "named crawler" };

  const lower = ua.toLowerCase();
  const tool = TOOL_TOKENS.find((token) => lower.includes(token));
  if (tool) return { allow: false, reason: `automation or scraping tool (${tool.trim()})` };
  if (GENERIC_BOT.test(ua)) return { allow: false, reason: "generic bot" };

  return { allow: true, reason: "browser or ordinary client" };
}
