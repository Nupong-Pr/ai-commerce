import { beforeEach, describe, expect, it } from "vitest";
import { _resetRateLimit, pruneRateLimit, rateLimit } from "./rate-limit";

const opts = { limit: 3, windowMs: 1000 };

beforeEach(() => _resetRateLimit());

describe("rateLimit", () => {
  it("allows up to the limit within a window", () => {
    const t = 0;
    expect(rateLimit("a", opts, t).ok).toBe(true);
    expect(rateLimit("a", opts, t).ok).toBe(true);
    expect(rateLimit("a", opts, t).ok).toBe(true);
    expect(rateLimit("a", opts, t).ok).toBe(false);
  });

  it("reports seconds until reset when blocked", () => {
    rateLimit("a", opts, 0);
    rateLimit("a", opts, 0);
    rateLimit("a", opts, 0);
    expect(rateLimit("a", opts, 200).retryAfter).toBe(1);
  });

  it("starts a fresh window once the old one expires", () => {
    for (let i = 0; i < 3; i += 1) rateLimit("a", opts, 0);
    expect(rateLimit("a", opts, 0).ok).toBe(false);
    expect(rateLimit("a", opts, 1000).ok).toBe(true);
  });

  it("tracks keys independently", () => {
    for (let i = 0; i < 3; i += 1) rateLimit("a", opts, 0);
    expect(rateLimit("a", opts, 0).ok).toBe(false);
    expect(rateLimit("b", opts, 0).ok).toBe(true);
  });
});

describe("pruneRateLimit", () => {
  it("drops only expired windows", () => {
    rateLimit("old", opts, 0);
    rateLimit("new", opts, 900);
    pruneRateLimit(1500);
    // "old" window was cleared -> its counter restarts from 1.
    for (let i = 0; i < 3; i += 1) rateLimit("old", opts, 1500);
    expect(rateLimit("old", opts, 1500).ok).toBe(false);
    // "new" still within its window -> already had 1 hit, 2 more then blocked.
    rateLimit("new", opts, 1500);
    rateLimit("new", opts, 1500);
    expect(rateLimit("new", opts, 1500).ok).toBe(false);
  });
});
