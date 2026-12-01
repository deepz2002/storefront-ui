import { ShoppingBag } from "lucide-react";
import Link from "next/link";

import { formatMoney } from "@/lib/format";
import type { Product } from "@/lib/types";

import { CATEGORY_LABELS, ProductImage } from "./ProductImage";
import { QuantityStepper } from "./QuantityStepper";
import { isAvailable, StockPill } from "./StockPill";

export function ProductDetail({
  product,
  quantity,
  added,
  onQuantityChange,
  onAdd,
}: {
  product: Product;
  quantity: number;
  added: boolean;
  onQuantityChange: (value: number) => void;
  onAdd: () => void;
}) {
  const available = isAvailable(product.stockLevel, product.status);

  return (
    <article className="grid gap-8 md:grid-cols-2 md:items-start">
      <ProductImage
        name={product.name}
        category={product.category}
        className="aspect-square w-full text-7xl"
      />
      <div className="flex flex-col items-start gap-4">
        <span className="text-sm text-muted-ink">
          {CATEGORY_LABELS[product.category]}
        </span>
        <h1 className="text-3xl sm:text-4xl">{product.name}</h1>
        <p className="text-2xl font-semibold">{formatMoney(product.price)}</p>
        <StockPill stockLevel={product.stockLevel} status={product.status} />
        <p className="max-w-prose">{product.description}</p>

        <div className="mt-2 flex flex-wrap items-center gap-3">
          <QuantityStepper
            label="Quantity"
            value={quantity}
            onChange={onQuantityChange}
            disabled={!available}
          />
          <button
            type="button"
            className="btn-primary"
            disabled={!available}
            onClick={onAdd}
          >
            <ShoppingBag aria-hidden className="h-5 w-5" />
            Add to order
          </button>
        </div>
        <p role="status" className="min-h-11 text-sage-ink">
          {added && (
            <>
              Added to your order.{" "}
              <Link href="/cart" className="link">
                View cart
              </Link>
            </>
          )}
        </p>
        <p className="text-sm text-muted-ink">SKU {product.sku}</p>
      </div>
    </article>
  );
}
