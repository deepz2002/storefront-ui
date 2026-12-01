import type { Metadata } from "next";
import { DM_Sans, Fraunces } from "next/font/google";
import { Suspense } from "react";

import { CartHeader } from "@/components/CartHeader";
import { Providers } from "@/components/Providers";

import "./globals.css";

const fraunces = Fraunces({
  subsets: ["latin"],
  weight: ["500", "600"],
  variable: "--font-fraunces",
});
const dmSans = DM_Sans({ subsets: ["latin"], variable: "--font-dm-sans" });

export const metadata: Metadata = {
  title: "ShopStream",
  description: "Find what you mean, not just what you type.",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={`${fraunces.variable} ${dmSans.variable}`}>
      <body>
        <a
          href="#content"
          className="sr-only z-50 rounded-full bg-surface px-4 py-2 focus:not-sr-only focus:fixed focus:left-4 focus:top-4"
        >
          Skip to content
        </a>
        <Providers>
          {/* the header reads the URL's query string */}
          <Suspense fallback={<div className="h-[69px] border-b border-line" />}>
            <CartHeader />
          </Suspense>
          <main id="content">{children}</main>
        </Providers>
      </body>
    </html>
  );
}
