/**
 * Pure cart model. No React, no storage — the provider wraps this and handles
 * persistence. Kept pure so the merge/clamp logic is unit-tested directly.
 */

export type CartItem = {
  productId: string;
  name: string;
  slug: string;
  price: number;
  imageUrl: string | null;
  stock: number;
  qty: number;
};

export type CartState = {
  items: CartItem[];
};

export type CartAction =
  | { type: "ADD"; item: Omit<CartItem, "qty">; qty?: number }
  | { type: "SET_QTY"; productId: string; qty: number }
  | { type: "REMOVE"; productId: string }
  | { type: "CLEAR" }
  | { type: "HYDRATE"; state: CartState };

export const emptyCart: CartState = { items: [] };

const clamp = (n: number, min: number, max: number) =>
  Math.min(Math.max(n, min), max);

export function cartReducer(state: CartState, action: CartAction): CartState {
  switch (action.type) {
    case "HYDRATE":
      return sanitize(action.state);

    case "ADD": {
      const { item } = action;
      if (item.stock <= 0) return state;
      const addQty = action.qty ?? 1;
      const existing = state.items.find((i) => i.productId === item.productId);
      if (existing) {
        return {
          items: state.items.map((i) =>
            i.productId === item.productId
              ? { ...i, ...item, qty: clamp(i.qty + addQty, 1, item.stock) }
              : i,
          ),
        };
      }
      return {
        items: [...state.items, { ...item, qty: clamp(addQty, 1, item.stock) }],
      };
    }

    case "SET_QTY": {
      if (action.qty <= 0) {
        return { items: state.items.filter((i) => i.productId !== action.productId) };
      }
      return {
        items: state.items.map((i) =>
          i.productId === action.productId
            ? { ...i, qty: clamp(action.qty, 1, i.stock) }
            : i,
        ),
      };
    }

    case "REMOVE":
      return { items: state.items.filter((i) => i.productId !== action.productId) };

    case "CLEAR":
      return emptyCart;

    default:
      return state;
  }
}

/** Drop malformed entries and out-of-stock lines coming back from storage. */
export function sanitize(state: unknown): CartState {
  if (!state || typeof state !== "object" || !Array.isArray((state as CartState).items)) {
    return emptyCart;
  }
  const items = (state as CartState).items
    .filter(
      (i) =>
        i &&
        typeof i.productId === "string" &&
        typeof i.price === "number" &&
        Number.isFinite(i.price) &&
        typeof i.stock === "number" &&
        typeof i.qty === "number",
    )
    .map((i) => ({
      ...i,
      qty: clamp(Math.floor(i.qty), 1, Math.max(1, i.stock)),
    }))
    .filter((i) => i.stock > 0);
  return { items };
}

export function cartCount(state: CartState): number {
  return state.items.reduce((n, i) => n + i.qty, 0);
}

export function cartSubtotal(state: CartState): number {
  return state.items.reduce((sum, i) => sum + i.price * i.qty, 0);
}
