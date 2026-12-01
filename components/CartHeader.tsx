"use client";

import { usePathname, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";

import { useCart } from "@/lib/cart";

import { Header } from "./Header";

/** How far the home page scrolls before its large search bar is out of view. */
const HERO_SCROLL = 360;

/** Feeds the header: live cart count, current query, when to show search. */
export function CartHeader() {
  const { count } = useCart();
  const pathname = usePathname();
  const params = useSearchParams();
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const update = () => setScrolled(window.scrollY > HERO_SCROLL);
    update();
    window.addEventListener("scroll", update, { passive: true });
    return () => window.removeEventListener("scroll", update);
  }, [pathname]);

  return (
    <Header
      cartCount={count}
      showSearch={pathname !== "/" || scrolled}
      query={pathname === "/search" ? (params.get("q") ?? "") : ""}
    />
  );
}
