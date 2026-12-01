"use client";

import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { useCallback, useState } from "react";

import { EmptyState } from "@/components/EmptyState";
import { ErrorState } from "@/components/ErrorState";
import { ProductDetail } from "@/components/ProductDetail";
import { RelatedStrip } from "@/components/RelatedStrip";
import { DetailSkeleton } from "@/components/Skeletons";
import { shop } from "@/lib/api";
import { useCart } from "@/lib/cart";
import type { Product, RelatedType } from "@/lib/types";
import { useRequest } from "@/lib/useRequest";

export default function ProductPage({ params }: { params: { id: string } }) {
  return (
    <div className="page">
      <Link href="/" className="link mb-4">
        <ArrowLeft aria-hidden className="h-4 w-4" />
        All products
      </Link>
      {/* a different product starts with a fresh quantity and tab */}
      <ProductView key={params.id} id={params.id} />
    </div>
  );
}

function ProductView({ id }: { id: string }) {
  const load = useCallback(() => shop.getProduct(id), [id]);
  const { state, reload } = useRequest(load);

  if (state.status === "loading") return <DetailSkeleton />;
  if (state.status === "error") {
    return state.error.status === 404 ? (
      <EmptyState title="This product doesn't exist.">
        <Link href="/" className="btn-primary">
          Back to the shop
        </Link>
      </EmptyState>
    ) : (
      <ErrorState message={state.error.message} onRetry={reload} />
    );
  }
  return (
    <>
      <Purchase product={state.data} />
      <Related id={id} />
    </>
  );
}

function Purchase({ product }: { product: Product }) {
  const cart = useCart();
  const [quantity, setQuantity] = useState(1);
  const [added, setAdded] = useState(false);

  return (
    <ProductDetail
      product={product}
      quantity={quantity}
      added={added}
      onQuantityChange={(value) => {
        setQuantity(value);
        setAdded(false);
      }}
      // stock is checked when the order is placed
      onAdd={() => {
        cart.add(product, quantity);
        setAdded(true);
      }}
    />
  );
}

function Related({ id }: { id: string }) {
  const cart = useCart();
  const [tab, setTab] = useState<RelatedType>("SIMILAR");
  const load = useCallback(() => shop.getRelated(id, tab), [id, tab]);
  const { state, reload } = useRequest(load);

  return (
    <RelatedStrip
      tab={tab}
      state={state}
      onTabChange={setTab}
      onRetry={reload}
      onAdd={(item) =>
        cart.add(
          {
            id: item.productId,
            name: item.name,
            price: item.price,
            category: item.category,
          },
          1,
        )
      }
    />
  );
}
