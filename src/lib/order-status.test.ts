import { describe, expect, it } from "vitest";
import {
  ORDER_STATUS_VALUES,
  canTransition,
  countsAsRevenue,
  nextStatuses,
  releasesStock,
} from "./order-status";

describe("canTransition", () => {
  it("allows the documented forward steps", () => {
    expect(canTransition("PENDING", "PAID")).toBe(true);
    expect(canTransition("PAID", "SHIPPED")).toBe(true);
    expect(canTransition("SHIPPED", "COMPLETED")).toBe(true);
  });

  it("allows cancelling from any non-terminal state", () => {
    expect(canTransition("PENDING", "CANCELLED")).toBe(true);
    expect(canTransition("PAID", "CANCELLED")).toBe(true);
    expect(canTransition("SHIPPED", "CANCELLED")).toBe(true);
  });

  it("rejects skipping steps and going backwards", () => {
    expect(canTransition("PENDING", "SHIPPED")).toBe(false);
    expect(canTransition("PAID", "PENDING")).toBe(false);
    expect(canTransition("SHIPPED", "PAID")).toBe(false);
  });

  it("treats COMPLETED and CANCELLED as terminal", () => {
    expect(nextStatuses("COMPLETED")).toEqual([]);
    expect(nextStatuses("CANCELLED")).toEqual([]);
    expect(canTransition("COMPLETED", "CANCELLED")).toBe(false);
  });

  it("has a flow entry for every status", () => {
    for (const s of ORDER_STATUS_VALUES) {
      expect(Array.isArray(nextStatuses(s))).toBe(true);
    }
  });
});

describe("countsAsRevenue", () => {
  it("excludes only cancelled orders", () => {
    expect(countsAsRevenue("PENDING")).toBe(true);
    expect(countsAsRevenue("COMPLETED")).toBe(true);
    expect(countsAsRevenue("CANCELLED")).toBe(false);
  });
});

describe("releasesStock", () => {
  it("returns reserved units only when an order is cancelled", () => {
    expect(releasesStock("CANCELLED")).toBe(true);
    expect(releasesStock("PENDING")).toBe(false);
    expect(releasesStock("PAID")).toBe(false);
    expect(releasesStock("SHIPPED")).toBe(false);
    expect(releasesStock("COMPLETED")).toBe(false);
  });
});
