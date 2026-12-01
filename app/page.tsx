"use client";

import { useRouter } from "next/navigation";
import { useCallback } from "react";

import { CATEGORIES, CategoryTabs } from "@/components/CategoryTabs";
import { EmptyState } from "@/components/EmptyState";
import { ErrorState } from "@/components/ErrorState";
import { Pagination } from "@/components/Pagination";
import { ProductCard, ProductGrid } from "@/components/ProductCard";
import { SearchBar } from "@/components/SearchBar";
import { ProductGridSkeleton } from "@/components/Skeletons";
import { SuggestionChips } from "@/components/SuggestionChips";
import { shop } from "@/lib/api";
import { useRequest } from "@/lib/useRequest";

const PAGE_SIZE = 12;

export default function HomePage({
  searchParams,
}: {
  searchParams: { page?: string; category?: string };
}) {
  const page = Math.max(1, Math.trunc(Number(searchParams.page)) || 1);
  const category = CATEGORIES.find((c) => c === searchParams.category);

  return (
    <>
      <Hero />
      <Browse page={page} category={category} />
    </>
  );
}

function Hero() {
  return (
    <section className="relative isolate flex min-h-[78svh] items-center overflow-hidden px-4 py-12">
      {/* soft shapes in clay and sage */}
      <div
        aria-hidden
        className="absolute inset-0 -z-10 [mask-image:linear-gradient(to_bottom,black_60%,transparent)]"
      >
        <div className="absolute -left-24 top-8 h-80 w-80 rounded-full bg-accent/20 blur-3xl" />
        <div className="absolute -right-16 bottom-4 h-96 w-96 rounded-full bg-sage/25 blur-3xl" />
        <div className="absolute left-1/2 top-1/3 h-64 w-64 -translate-x-1/2 rounded-full bg-amber/10 blur-3xl" />
      </div>
      <div className="mx-auto flex w-full max-w-2xl flex-col items-center gap-6 text-center">
        <h1 className="text-4xl sm:text-5xl md:text-6xl">
          Find what you mean, not just what you type
        </h1>
        <p className="text-lg text-muted-ink">
          Describe the moment, the person or the need. We&apos;ll find what fits.
        </p>
        <SearchBar size="hero" />
        <SuggestionChips />
      </div>
    </section>
  );
}

function Browse({
  page,
  category,
}: {
  page: number;
  category?: (typeof CATEGORIES)[number];
}) {
  const router = useRouter();
  const load = useCallback(
    () => shop.listProducts({ page, pageSize: PAGE_SIZE, category }),
    [page, category],
  );
  const { state, reload } = useRequest(load);

  function goTo(next: number) {
    const params = new URLSearchParams();
    if (category) params.set("category", category);
    if (next > 1) params.set("page", String(next));
    router.push(`/?${params}`, { scroll: false });
    document.getElementById("shop")?.scrollIntoView();
  }

  return (
    <section id="shop" className="page scroll-mt-24" aria-labelledby="shop-heading">
      <div className="mb-6 flex flex-col gap-4">
        <h2 id="shop-heading" className="text-3xl">
          Browse the shop
        </h2>
        <CategoryTabs active={category} />
      </div>

      {state.status === "loading" && <ProductGridSkeleton />}
      {state.status === "error" && (
        <ErrorState message={state.error.message} onRetry={reload} />
      )}
      {state.status === "success" &&
        (state.data.items.length === 0 ? (
          <EmptyState title="Nothing on this shelf yet.">
            <button type="button" className="btn-primary" onClick={() => goTo(1)}>
              Go to the first page
            </button>
          </EmptyState>
        ) : (
          <>
            <ProductGrid>
              {state.data.items.map((p) => (
                <li key={p.id}>
                  <ProductCard {...p} />
                </li>
              ))}
            </ProductGrid>
            <Pagination
              page={page}
              pageSize={PAGE_SIZE}
              total={state.data.total}
              onPage={goTo}
            />
          </>
        ))}
    </section>
  );
}
