"use client";

import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useReducer,
  useRef,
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
} from "@/lib/cart";

const STORAGE_KEY = "ai-commerce-cart-v1";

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
  const [state, dispatch] = useReducer(cartReducer, emptyCart);
  const [isOpen, setIsOpen] = useState(false);
  const loadedRef = useRef(false);
  const hydrated = useHydrated();

  // Load once on mount (dispatch in an effect is fine; only setState is flagged).
  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) dispatch({ type: "HYDRATE", state: sanitize(JSON.parse(raw)) });
    } catch {
      /* corrupt or unavailable storage — start empty */
    }
    loadedRef.current = true;
  }, []);

  // Persist after the initial load has run, so we never clobber stored state.
  useEffect(() => {
    if (!loadedRef.current) return;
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
