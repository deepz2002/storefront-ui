"use client";

// Cart state: React context, saved to localStorage.
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";

import type { Category, Product } from "./types";

const STORAGE_KEY = "shopstream.cart.v1";
export const MAX_QUANTITY = 999;

export interface CartLine {
  productId: string;
  name: string;
  /** Price when added. The order uses the price at the time it is placed. */
  price: number;
  quantity: number;
  category?: Category;
}

/** What is needed to put something in the cart. */
export type Addable = Pick<Product, "id" | "name" | "price" | "category">;

interface Cart {
  /** False until the saved cart has been read in the browser. */
  ready: boolean;
  lines: CartLine[];
  count: number;
  subtotal: number;
  add: (product: Addable, quantity: number) => void;
  setQuantity: (productId: string, quantity: number) => void;
  remove: (productId: string) => void;
  clear: () => void;
}

const CartContext = createContext<Cart | null>(null);

const clamp = (quantity: number) =>
  Math.min(MAX_QUANTITY, Math.max(1, Math.trunc(quantity)));

function isCartLine(value: unknown): value is CartLine {
  const line = value as Partial<CartLine> | null;
  return (
    typeof line?.productId === "string" &&
    typeof line.name === "string" &&
    typeof line.price === "number" &&
    Number.isInteger(line.quantity) &&
    (line.quantity as number) > 0
  );
}

function readSaved(): CartLine[] {
  try {
    const saved: unknown = JSON.parse(
      window.localStorage.getItem(STORAGE_KEY) ?? "[]",
    );
    return Array.isArray(saved) ? saved.filter(isCartLine) : [];
  } catch {
    return [];
  }
}

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [lines, setLines] = useState<CartLine[]>([]);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    setLines(readSaved());
    setReady(true);
    // keep tabs in step, so an order placed in one empties the cart in others
    const onStorage = (event: StorageEvent) => {
      if (event.key === STORAGE_KEY) setLines(readSaved());
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  useEffect(() => {
    if (!ready) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(lines));
    } catch {
      // storage blocked or full: the cart still works until the page closes
    }
  }, [lines, ready]);

  const add = useCallback((product: Addable, quantity: number) => {
    setLines((current) => {
      const existing = current.find((l) => l.productId === product.id);
      const line: CartLine = {
        productId: product.id,
        name: product.name,
        price: product.price,
        quantity: clamp((existing?.quantity ?? 0) + quantity),
        category: product.category,
      };
      return existing
        ? current.map((l) => (l.productId === product.id ? line : l))
        : [...current, line];
    });
  }, []);

  const setQuantity = useCallback((productId: string, quantity: number) => {
    setLines((current) =>
      current.map((l) =>
        l.productId === productId ? { ...l, quantity: clamp(quantity) } : l,
      ),
    );
  }, []);

  const remove = useCallback((productId: string) => {
    setLines((current) => current.filter((l) => l.productId !== productId));
  }, []);

  const clear = useCallback(() => setLines([]), []);

  const value = useMemo<Cart>(
    () => ({
      ready,
      lines,
      count: lines.reduce((sum, l) => sum + l.quantity, 0),
      // add up in cents to avoid floating point drift
      subtotal:
        lines.reduce(
          (sum, l) => sum + Math.round(l.price * 100) * l.quantity,
          0,
        ) / 100,
      add,
      setQuantity,
      remove,
      clear,
    }),
    [ready, lines, add, setQuantity, remove, clear],
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart(): Cart {
  const cart = useContext(CartContext);
  if (!cart) throw new Error("useCart must be used inside CartProvider");
  return cart;
}
