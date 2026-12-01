import type { Product } from "@/lib/types";

const LOW_STOCK = 5;

export function isAvailable(
  stockLevel: number,
  status: Product["status"] = "ACTIVE",
): boolean {
  return status === "ACTIVE" && stockLevel > 0;
}

export function StockPill({
  stockLevel,
  status,
}: {
  stockLevel: number;
  status?: Product["status"];
}) {
  if (!isAvailable(stockLevel, status)) {
    return <span className="pill bg-rose/10 text-rose-ink">Sold out</span>;
  }
  if (stockLevel <= LOW_STOCK) {
    return (
      <span className="pill bg-amber/15 text-amber-ink">
        Only {stockLevel} left
      </span>
    );
  }
  return <span className="pill bg-sage/15 text-sage-ink">In stock</span>;
}
