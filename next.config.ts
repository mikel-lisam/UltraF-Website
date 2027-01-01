import type { NextConfig } from "next";

const securityHeaders = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
];

const nextConfig: NextConfig = {
  reactStrictMode: true,
  // Dev-only: allow the hosted preview origin to load HMR and dev resources.
  allowedDevOrigins: ["*.e2b.app"],
  poweredByHeader: false,
  async headers() {
    return [{ source: "/:path*", headers: securityHeaders }];
  },
  /**
   * Local development only. In production Vercel routes /api/playground to the Python
   * function in api/playground.py. Setting PLAYGROUND_DEV_URL (for example
   * http://127.0.0.1:8001, started by scripts/playground-dev-server.py) proxies the same
   * path to that server, so the browser only makes same-origin requests.
   */
  async rewrites() {
    const target = process.env.PLAYGROUND_DEV_URL;
    if (!target) return [];
    return [{ source: "/api/playground", destination: `${target.replace(/\/$/, "")}/api/playground` }];
  },
};

export default nextConfig;
