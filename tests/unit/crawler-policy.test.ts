import { describe, expect, it } from "vitest";
import { evaluateUserAgent } from "@/lib/crawler-policy";

const GOOGLEBOT = "Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)";
const CHROME = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0 Safari/537.36";

describe("evaluateUserAgent", () => {
  it("allows Google's search crawlers", () => {
    expect(evaluateUserAgent(GOOGLEBOT).allow).toBe(true);
    expect(evaluateUserAgent("Googlebot-Image/1.0").allow).toBe(true);
    expect(evaluateUserAgent("Mozilla/5.0 (compatible; Google-InspectionTool/1.0)").allow).toBe(true);
  });

  it("allows link-preview bots", () => {
    expect(evaluateUserAgent("facebookexternalhit/1.1").allow).toBe(true);
    expect(evaluateUserAgent("Twitterbot/1.0").allow).toBe(true);
    expect(evaluateUserAgent("Slackbot-LinkExpanding 1.0").allow).toBe(true);
  });

  it("allows ordinary browsers and curl", () => {
    expect(evaluateUserAgent(CHROME).allow).toBe(true);
    expect(evaluateUserAgent("curl/8.5.0").allow).toBe(true);
    expect(evaluateUserAgent("Wget/1.21.4").allow).toBe(true);
  });

  it("blocks search engines other than Google", () => {
    expect(evaluateUserAgent("Mozilla/5.0 (compatible; bingbot/2.0; +http://www.bing.com/bingbot.htm)").allow).toBe(false);
    expect(evaluateUserAgent("Mozilla/5.0 (compatible; YandexBot/3.0)").allow).toBe(false);
    expect(evaluateUserAgent("Baiduspider/2.0").allow).toBe(false);
    expect(evaluateUserAgent("DuckDuckBot/1.1").allow).toBe(false);
  });

  it("blocks AI training and retrieval crawlers", () => {
    expect(evaluateUserAgent("Mozilla/5.0 AppleWebKit/537.36; compatible; GPTBot/1.2").allow).toBe(false);
    expect(evaluateUserAgent("ClaudeBot/1.0").allow).toBe(false);
    expect(evaluateUserAgent("CCBot/2.0").allow).toBe(false);
    expect(evaluateUserAgent("Bytespider").allow).toBe(false);
    expect(evaluateUserAgent("PerplexityBot/1.0").allow).toBe(false);
  });

  it("blocks SEO and data-harvesting crawlers", () => {
    expect(evaluateUserAgent("Mozilla/5.0 (compatible; AhrefsBot/7.0)").allow).toBe(false);
    expect(evaluateUserAgent("Mozilla/5.0 (compatible; SemrushBot/7~bl)").allow).toBe(false);
    expect(evaluateUserAgent("MJ12bot/v1.4.8").allow).toBe(false);
  });

  it("blocks scraping tools, HTTP libraries and headless browsers", () => {
    expect(evaluateUserAgent("Scrapy/2.11 (+https://scrapy.org)").allow).toBe(false);
    expect(evaluateUserAgent("python-requests/2.31.0").allow).toBe(false);
    expect(evaluateUserAgent("Python-urllib/3.11").allow).toBe(false);
    expect(evaluateUserAgent("aiohttp/3.9.1").allow).toBe(false);
    expect(evaluateUserAgent("httpx/0.27.0").allow).toBe(false);
    expect(evaluateUserAgent("Go-http-client/2.0").allow).toBe(false);
    expect(evaluateUserAgent("Java/17.0.2").allow).toBe(false);
    expect(evaluateUserAgent("node-fetch/1.0").allow).toBe(false);
    expect(evaluateUserAgent("Mozilla/5.0 HeadlessChrome/120.0.0.0 Safari/537.36").allow).toBe(false);
    expect(evaluateUserAgent("HTTrack 3.49").allow).toBe(false);
  });

  it("blocks missing or empty user agents", () => {
    expect(evaluateUserAgent(null).allow).toBe(false);
    expect(evaluateUserAgent(undefined).allow).toBe(false);
    expect(evaluateUserAgent("   ").allow).toBe(false);
  });

  it("blocks generic bots and spiders not on a list", () => {
    expect(evaluateUserAgent("SomeNewBot/1.0").allow).toBe(false);
    expect(evaluateUserAgent("Acme-Spider/2.1").allow).toBe(false);
    expect(evaluateUserAgent("DataHarvester").allow).toBe(false);
  });
});
