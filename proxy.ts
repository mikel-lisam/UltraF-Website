import { NextResponse, type NextRequest } from "next/server";
import { evaluateUserAgent } from "@/lib/crawler-policy";
import { clientKey, isBanned, recordStrike } from "@/lib/ban-list";

/**
 * Crawler gate and ban list. Runs before every page and API request except the static assets below.
 * robots.txt, sitemap.xml and the web manifest are always served, so crawlers can read the policy.
 * The user-agent rules live in app/lib/crawler-policy.ts. Bans live in app/lib/ban-list.ts.
 */
const ALWAYS_SERVED = new Set(["/robots.txt", "/sitemap.xml", "/manifest.webmanifest"]);

function refuse(message: string) {
  return new NextResponse(message, {
    status: 403,
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "X-Robots-Tag": "noindex, nofollow, noarchive, nosnippet",
      "Cache-Control": "no-store",
    },
  });
}

export function proxy(request: NextRequest) {
  if (ALWAYS_SERVED.has(request.nextUrl.pathname)) return NextResponse.next();

  const key = clientKey(request.headers);
  if (key && isBanned(key)) {
    return refuse("Forbidden: this client is temporarily banned from the site.");
  }

  const verdict = evaluateUserAgent(request.headers.get("user-agent"));
  if (verdict.allow) return NextResponse.next();

  if (key && recordStrike(key)) {
    return refuse("Forbidden: this client is temporarily banned from the site.");
  }
  return refuse("Forbidden: automated access is not permitted for this client.");
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon\\.ico|favicon\\.png|icon\\.png|apple-icon\\.png|opengraph-image\\.png).*)"],
};
