import Link from "next/link";

import { SearchBar } from "./SearchBar";

export function Header({ cartCount }: { cartCount: number }) {
  return (
    <header className="header">
      <div className="header-inner">
        <Link href="/" className="logo">
          ShopStream
        </Link>
        <SearchBar />
        <nav className="nav">
          <Link href="/cart">
            Cart
            <span className="cart-count">{cartCount}</span>
          </Link>
          <Link href="/orders">My orders</Link>
        </nav>
      </div>
    </header>
  );
}
