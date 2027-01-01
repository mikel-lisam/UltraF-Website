import { beforeEach, describe, expect, it } from "vitest";
import { BAN_MS, STRIKE_LIMIT, STRIKE_WINDOW_MS, clientKey, isBanned, recordStrike, resetBanList, trackedClients } from "@/lib/ban-list";

const T0 = 1_000_000_000_000;

describe("ban list", () => {
  beforeEach(() => resetBanList());

  it("bans a client after the strike limit within the window", () => {
    for (let i = 0; i < STRIKE_LIMIT - 1; i++) expect(recordStrike("a", T0 + i)).toBe(false);
    expect(isBanned("a", T0 + 10)).toBe(false);
    expect(recordStrike("a", T0 + STRIKE_LIMIT)).toBe(true);
    expect(isBanned("a", T0 + STRIKE_LIMIT + 1)).toBe(true);
  });

  it("does not ban when strikes are spread beyond the window", () => {
    for (let i = 0; i < STRIKE_LIMIT + 2; i++) {
      recordStrike("slow", T0 + i * (STRIKE_WINDOW_MS + 1));
    }
    expect(isBanned("slow", T0 + (STRIKE_LIMIT + 2) * (STRIKE_WINDOW_MS + 1))).toBe(false);
  });

  it("lifts the ban after the ban duration", () => {
    for (let i = 0; i < STRIKE_LIMIT; i++) recordStrike("b", T0);
    expect(isBanned("b", T0 + BAN_MS - 1)).toBe(true);
    expect(isBanned("b", T0 + BAN_MS)).toBe(false);
  });

  it("keeps clients independent", () => {
    for (let i = 0; i < STRIKE_LIMIT; i++) recordStrike("x", T0);
    expect(isBanned("x", T0)).toBe(true);
    expect(isBanned("y", T0)).toBe(false);
  });

  it("hashes addresses and never stores the raw address", () => {
    const headers = new Headers({ "x-forwarded-for": "203.0.113.7, 10.0.0.1" });
    const key = clientKey(headers);
    expect(key).toMatch(/^[0-9a-f]{16}$/);
    expect(key).not.toContain("203.0.113.7");
    expect(clientKey(new Headers({ "x-forwarded-for": "203.0.113.7" }))).toBe(key);
  });

  it("falls back to x-real-ip and returns null when no address is known", () => {
    expect(clientKey(new Headers({ "x-real-ip": "198.51.100.4" }))).toMatch(/^[0-9a-f]{16}$/);
    expect(clientKey(new Headers())).toBeNull();
  });

  it("keeps memory bounded", () => {
    for (let i = 0; i < 10_050; i++) recordStrike(`k${i}`, T0);
    expect(trackedClients()).toBeLessThanOrEqual(10_000);
  });
});
