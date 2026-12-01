"use client";

import Link from "next/link";
import { useCallback } from "react";

import { Pagination } from "@/components/Pagination";
import { ProductCard } from "@/components/ProductCard";
import { ErrorPanel, Loading } from "@/components/States";
import { api } from "@/lib/api";
import { useRequest } from "@/lib/useRequest";

const PAGE_SIZE = 12;

export default function HomePage({
  searchParams,
}: {
  searchParams: { page?: string };
}) {
  const page = Math.max(1, Math.trunc(Number(searchParams.page)) || 1);

  const load = useCallback(
    () => api.get("/products", { query: { page, pageSize: PAGE_SIZE } }),
    [page],
  );
  const { state, reload } = useRequest(load);

  return (
    <>
      <h1>Products</h1>
      {state.status === "loading" && <Loading label="Loading products…" />}
      {state.status === "error" && (
        <ErrorPanel error={state.error} onRetry={reload} />
      )}
      {state.status === "success" &&
        (state.data.items.length === 0 ? (
          <p className="muted">
            No products on this page. <Link href="/">Go to the first page</Link>
          </p>
        ) : (
          <>
            <div className="grid">
              {state.data.items.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
            <Pagination
              page={page}
              pageSize={PAGE_SIZE}
              total={state.data.total}
            />
          </>
        ))}
    </>
  );
}
