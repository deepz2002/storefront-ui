"use client";

import Link from "next/link";
import { useCallback, useState } from "react";

import { ProductDetail } from "@/components/ProductDetail";
import { ErrorPanel, Loading } from "@/components/States";
import { api, type Schemas } from "@/lib/api";
import { MAX_QUANTITY, useCart } from "@/lib/cart";
import { useRequest } from "@/lib/useRequest";

export default function ProductPage({ params }: { params: { id: string } }) {
  const load = useCallback(
    () =>
      api.get("/products/{product_id}", { path: { product_id: params.id } }),
    [params.id],
  );
  const { state, reload } = useRequest(load);
  const cart = useCart();
  const [quantity, setQuantity] = useState("1");
  const [added, setAdded] = useState(false);

  function addToCart(product: Schemas["Product"]) {
    cart.add(product, Number(quantity));
    setAdded(true);
  }

  return (
    <>
      <p>
        <Link href="/">← All products</Link>
      </p>
      {state.status === "loading" && <Loading label="Loading product…" />}
      {state.status === "error" &&
        (state.error.status === 404 ? (
          <p>This product doesn&apos;t exist.</p>
        ) : (
          <ErrorPanel error={state.error} onRetry={reload} />
        ))}
      {state.status === "success" && (
        <>
          {/* stock is checked when the order is placed, not here */}
          <ProductDetail
            product={state.data}
            quantity={quantity}
            maxQuantity={MAX_QUANTITY}
            onQuantityChange={(value) => {
              setQuantity(value);
              setAdded(false);
            }}
            onAdd={() => addToCart(state.data)}
          />
          {added && (
            <p className="state-ok" role="status">
              Added to your order. <Link href="/cart">View cart</Link>
            </p>
          )}
        </>
      )}
    </>
  );
}
