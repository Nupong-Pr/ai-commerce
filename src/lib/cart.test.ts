import { describe, expect, it } from "vitest";
import {
  cartCount,
  cartReducer,
  cartSubtotal,
  emptyCart,
  sanitize,
  type CartItem,
  type CartState,
} from "./cart";

const item = (over: Partial<CartItem> = {}): Omit<CartItem, "qty"> => ({
  productId: "p1",
  name: "เสื้อยืด",
  slug: "tee",
  price: 290,
  imageUrl: null,
  stock: 10,
  ...over,
});

describe("cartReducer ADD", () => {
  it("adds a new line with qty 1 by default", () => {
    const s = cartReducer(emptyCart, { type: "ADD", item: item() });
    expect(s.items).toHaveLength(1);
    expect(s.items[0].qty).toBe(1);
  });

  it("merges quantity for an existing product", () => {
    let s = cartReducer(emptyCart, { type: "ADD", item: item(), qty: 2 });
    s = cartReducer(s, { type: "ADD", item: item(), qty: 3 });
    expect(s.items).toHaveLength(1);
    expect(s.items[0].qty).toBe(5);
  });

  it("clamps quantity to available stock", () => {
    const s = cartReducer(emptyCart, { type: "ADD", item: item({ stock: 3 }), qty: 99 });
    expect(s.items[0].qty).toBe(3);
  });

  it("ignores a sold-out product", () => {
    const s = cartReducer(emptyCart, { type: "ADD", item: item({ stock: 0 }) });
    expect(s.items).toHaveLength(0);
  });
});

describe("cartReducer SET_QTY / REMOVE / CLEAR", () => {
  const base: CartState = { items: [{ ...item(), qty: 2 }] };

  it("sets and clamps quantity", () => {
    expect(cartReducer(base, { type: "SET_QTY", productId: "p1", qty: 99 }).items[0].qty).toBe(10);
  });

  it("removes the line when quantity drops to 0 or below", () => {
    expect(cartReducer(base, { type: "SET_QTY", productId: "p1", qty: 0 }).items).toHaveLength(0);
  });

  it("REMOVE drops the matching line", () => {
    expect(cartReducer(base, { type: "REMOVE", productId: "p1" }).items).toHaveLength(0);
  });

  it("CLEAR empties the cart", () => {
    expect(cartReducer(base, { type: "CLEAR" }).items).toHaveLength(0);
  });
});

describe("sanitize / HYDRATE", () => {
  it("drops malformed and out-of-stock entries and floors qty", () => {
    const dirty = {
      items: [
        { ...item(), qty: 2.7 },
        { ...item({ productId: "p2", stock: 0 }), qty: 1 },
        { productId: "bad" },
      ],
    };
    const clean = sanitize(dirty);
    expect(clean.items).toHaveLength(1);
    expect(clean.items[0].qty).toBe(2);
  });

  it("returns an empty cart for garbage input", () => {
    expect(sanitize(null).items).toHaveLength(0);
    expect(sanitize({ nope: 1 }).items).toHaveLength(0);
  });
});

describe("totals", () => {
  const s: CartState = {
    items: [
      { ...item(), qty: 2 },
      { ...item({ productId: "p2", price: 100 }), qty: 1 },
    ],
  };
  it("cartCount sums quantities", () => expect(cartCount(s)).toBe(3));
  it("cartSubtotal sums price * qty", () => expect(cartSubtotal(s)).toBe(680));
});
