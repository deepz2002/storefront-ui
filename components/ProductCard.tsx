import Link from "next/link";

import type { Schemas } from "@/lib/api";
import { formatMoney } from "@/lib/format";

import { StockBadge } from "./StockBadge";

export function ProductCard({ product }: { product: Schemas["Product"] }) {
  return (
    <Link href={`/products/${product.id}`} className="card">
      <span className="card-category">{product.category}</span>
      <span className="card-name">{product.name}</span>
      <span className="muted">{product.shortDescription}</span>
      <span className="card-foot">
        <strong>{formatMoney(product.price)}</strong>
        <StockBadge product={product} />
      </span>
    </Link>
  );
}
