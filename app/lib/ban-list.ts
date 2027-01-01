import { createHash } from "node:crypto";

/**
 * Temporary bans for clients that keep sending blocked requests.
 *
 * - Clients are keyed by a hash of their address. Raw IP addresses are never stored.
 * - A client that is refused STRIKE_LIMIT times within STRIKE_WINDOW_MS is banned for BAN_MS.
 * - State is held in memory for the running instance. Serverless instances do not share it, and it is
 *   cleared when an instance restarts. Bans that must hold everywhere belong in the Vercel Firewall (see docs/deployment.md).
 */

export const STRIKE_LIMIT = 5;
export const STRIKE_WINDOW_MS = 10 * 60 * 1000;
export const BAN_MS = 24 * 60 * 60 * 1000;
const MAX_TRACKED = 10_000;

type Entry = { strikes: number; windowStart: number; bannedUntil: number };

const store = new Map<string, Entry>();

/** Hashed client key from forwarded headers, or null when no address is known. */
export function clientKey(headers: Headers): string | null {
  const forwarded = headers.get("x-forwarded-for") ?? "";
  const raw = (forwarded.split(",")[0] ?? "").trim() || (headers.get("x-real-ip") ?? "").trim();
  if (!raw) return null;
  return createHash("sha256").update(raw).digest("hex").slice(0, 16);
}

export function isBanned(key: string, now: number = Date.now()): boolean {
  const entry = store.get(key);
  return !!entry && entry.bannedUntil > now;
}

/** Record one refused request. Returns true when this request leaves the client banned. */
export function recordStrike(key: string, now: number = Date.now()): boolean {
  let entry = store.get(key);
  if (!entry || now - entry.windowStart > STRIKE_WINDOW_MS) {
    entry = { strikes: 0, windowStart: now, bannedUntil: entry?.bannedUntil ?? 0 };
  }
  entry.strikes += 1;
  if (entry.strikes >= STRIKE_LIMIT) entry.bannedUntil = now + BAN_MS;
  store.set(key, entry);
  prune(now);
  return entry.bannedUntil > now;
}

function prune(now: number) {
  if (store.size <= MAX_TRACKED) return;
  for (const [key, entry] of store) {
    if (entry.bannedUntil <= now && now - entry.windowStart > STRIKE_WINDOW_MS) store.delete(key);
  }
  // Still too large: drop the oldest entries.
  for (const key of store.keys()) {
    if (store.size <= MAX_TRACKED) break;
    store.delete(key);
  }
}

/** Test helper. */
export function resetBanList() {
  store.clear();
}

export function trackedClients(): number {
  return store.size;
}
