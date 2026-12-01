import type { Metadata } from "next";

import { CartHeader } from "@/components/CartHeader";
import { CartProvider } from "@/lib/cart";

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
        <CartProvider>
          <CartHeader />
          <main className="main">{children}</main>
        </CartProvider>
      </body>
    </html>
  );
}
