"use client";

import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useReducer,
  useState,
  useSyncExternalStore,
  type ReactNode,
} from "react";
import {
  cartCount,
  cartReducer,
  cartSubtotal,
  emptyCart,
  sanitize,
  type CartItem,
  type CartState,
} from "@/lib/cart";

const STORAGE_KEY = "ai-commerce-cart-v1";

/** Read + sanitize the persisted cart. Runs once as the reducer's lazy init. */
function loadCart(): CartState {
  if (typeof window === "undefined") return emptyCart;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    return raw ? sanitize(JSON.parse(raw)) : emptyCart;
  } catch {
    return emptyCart;
  }
}

const emptySubscribe = () => () => {};
/** SSR-safe "are we on the client yet" — no setState in an effect. */
function useHydrated() {
  return useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false,
  );
}

type CartContextValue = {
  items: CartItem[];
  count: number;
  subtotal: number;
  hydrated: boolean;
  isOpen: boolean;
  openCart: () => void;
  closeCart: () => void;
  add: (item: Omit<CartItem, "qty">, qty?: number) => void;
  setQty: (productId: string, qty: number) => void;
  remove: (productId: string) => void;
  clear: () => void;
};

const CartContext = createContext<CartContextValue | null>(null);

export function CartProvider({ children }: { children: ReactNode }) {
  // Lazy init reads localStorage synchronously on the client's first render, so
  // there is no window where an effect could persist an empty cart over it.
  // SSR / hydration render returns emptyCart; consumers gate on `hydrated`.
  const [state, dispatch] = useReducer(cartReducer, undefined, loadCart);
  const [isOpen, setIsOpen] = useState(false);
  const hydrated = useHydrated();

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      /* quota or unavailable — ignore */
    }
  }, [state]);

  const value = useMemo<CartContextValue>(
    () => ({
      items: state.items,
      count: cartCount(state),
      subtotal: cartSubtotal(state),
      hydrated,
      isOpen,
      openCart: () => setIsOpen(true),
      closeCart: () => setIsOpen(false),
      add: (item, qty) => {
        dispatch({ type: "ADD", item, qty });
        setIsOpen(true);
      },
      setQty: (productId, qty) => dispatch({ type: "SET_QTY", productId, qty }),
      remove: (productId) => dispatch({ type: "REMOVE", productId }),
      clear: () => dispatch({ type: "CLEAR" }),
    }),
    [state, hydrated, isOpen],
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart(): CartContextValue {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used within <CartProvider>");
  return ctx;
}
