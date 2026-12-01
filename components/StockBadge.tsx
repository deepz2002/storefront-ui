import type { Schemas } from "@/lib/api";

const LOW_STOCK = 5;

export const isSoldOut = (product: Schemas["Product"]) =>
  product.status === "OUT_OF_STOCK" || product.stockLevel === 0;

export function StockBadge({ product }: { product: Schemas["Product"] }) {
  if (isSoldOut(product)) {
    return <span className="badge badge-bad">Sold out</span>;
  }
  if (product.stockLevel <= LOW_STOCK) {
    return (
      <span className="badge badge-warn">Only {product.stockLevel} left</span>
    );
  }
  return <span className="badge badge-ok">In stock</span>;
}
