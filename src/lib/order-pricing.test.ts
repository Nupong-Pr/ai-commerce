import { describe, expect, it } from "vitest";
import { CheckoutError, priceOrder, type PricingProduct } from "./order-pricing";

const product = (over: Partial<PricingProduct> = {}): PricingProduct => ({
  id: "p1",
  name: "เสื้อยืด",
  price: 100,
  stock: 10,
  isActive: true,
  ...over,
});

describe("priceOrder", () => {
  it("prices lines from the authoritative product rows, not the request", () => {
    const result = priceOrder(
      [{ productId: "p1", quantity: 2 }],
      [product({ price: 149 })],
    );
    expect(result.lines).toEqual([
      { productId: "p1", name: "เสื้อยืด", price: 149, quantity: 2, lineTotal: 298 },
    ]);
    expect(result.total).toBe(298);
  });

  it("sums multiple lines", () => {
    const result = priceOrder(
      [
        { productId: "p1", quantity: 1 },
        { productId: "p2", quantity: 3 },
      ],
      [product(), product({ id: "p2", price: 50 })],
    );
    expect(result.total).toBe(100 + 150);
  });

  it("rounds line totals to 2 decimals", () => {
    const result = priceOrder(
      [{ productId: "p1", quantity: 3 }],
      [product({ price: 33.33 })],
    );
    expect(result.total).toBe(99.99);
  });

  it("throws EMPTY for no items", () => {
    expect(() => priceOrder([], [product()])).toThrow(CheckoutError);
    try {
      priceOrder([], [product()]);
    } catch (e) {
      expect((e as CheckoutError).code).toBe("EMPTY");
    }
  });

  it("throws NOT_FOUND when a product is missing", () => {
    try {
      priceOrder([{ productId: "gone", quantity: 1 }], [product()]);
      throw new Error("should have thrown");
    } catch (e) {
      expect((e as CheckoutError).code).toBe("NOT_FOUND");
    }
  });

  it("throws INACTIVE for a hidden product", () => {
    try {
      priceOrder([{ productId: "p1", quantity: 1 }], [product({ isActive: false })]);
      throw new Error("should have thrown");
    } catch (e) {
      expect((e as CheckoutError).code).toBe("INACTIVE");
    }
  });

  it("throws OUT_OF_STOCK when quantity exceeds stock", () => {
    try {
      priceOrder([{ productId: "p1", quantity: 11 }], [product({ stock: 10 })]);
      throw new Error("should have thrown");
    } catch (e) {
      expect((e as CheckoutError).code).toBe("OUT_OF_STOCK");
    }
  });

  it("allows buying exactly the remaining stock", () => {
    const result = priceOrder(
      [{ productId: "p1", quantity: 10 }],
      [product({ stock: 10 })],
    );
    expect(result.lines[0].quantity).toBe(10);
  });

  it("skips non-positive quantities", () => {
    const result = priceOrder(
      [
        { productId: "p1", quantity: 0 },
        { productId: "p2", quantity: 2 },
      ],
      [product(), product({ id: "p2" })],
    );
    expect(result.lines).toHaveLength(1);
    expect(result.lines[0].productId).toBe("p2");
  });
});
