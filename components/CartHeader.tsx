"use client";

import { useCart } from "@/lib/cart";

import { Header } from "./Header";

/** Connects the header to the live cart count. */
export function CartHeader() {
  const { count } = useCart();
  return <Header cartCount={count} />;
}
