import { Package, ShoppingBag } from "lucide-react";
import Link from "next/link";

import { SearchBar } from "./SearchBar";

const NAV_LINK =
  "inline-flex min-h-11 min-w-11 items-center justify-center gap-2 rounded-full px-3 transition duration-200 hover:bg-surface-2";

export function Header({
  cartCount,
  showSearch,
  query,
}: {
  cartCount: number;
  showSearch: boolean;
  query: string;
}) {
  return (
    <header className="sticky top-0 z-30 border-b border-line bg-bg/90 backdrop-blur">
      <div className="mx-auto flex w-full max-w-6xl flex-wrap items-center gap-x-4 gap-y-2 px-4 py-3 sm:px-6">
        <Link
          href="/"
          className="inline-flex min-h-11 items-center font-serif text-2xl font-semibold"
        >
          ShopStream
        </Link>

        {/* its own row on small screens */}
        {showSearch && (
          <div className="order-last w-full animate-fade-in md:order-none md:mx-auto md:w-auto md:max-w-md md:flex-1">
            <SearchBar key={query} initialQuery={query} />
          </div>
        )}

        <nav aria-label="Main" className="ml-auto flex items-center gap-1">
          <Link href="/cart" className={NAV_LINK}>
            <ShoppingBag aria-hidden className="h-5 w-5" />
            <span className="sr-only sm:not-sr-only">Cart</span>
            <span className="inline-flex h-6 min-w-6 items-center justify-center rounded-full bg-accent-ink px-1.5 text-sm font-medium text-surface">
              {cartCount}
              <span className="sr-only"> items</span>
            </span>
          </Link>
          <Link href="/orders" className={NAV_LINK}>
            <Package aria-hidden className="h-5 w-5" />
            <span className="sr-only sm:not-sr-only">My orders</span>
          </Link>
        </nav>
      </div>
    </header>
  );
}
