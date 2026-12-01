import type { Metadata } from "next";

import { Header } from "@/components/Header";

import "./globals.css";

export const metadata: Metadata = {
  title: "ShopStream",
  description: "Semantic storefront",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>
        {/* the cart count is wired to cart state in Phase 1 */}
        <Header cartCount={0} />
        <main className="main">{children}</main>
      </body>
    </html>
  );
}
