import Link from "next/link";

import { formatMoney } from "@/lib/format";
import type { Category, Product } from "@/lib/types";

import { MatchScoreBar } from "./MatchScoreBar";
import { CATEGORY_LABELS, ProductImage } from "./ProductImage";
import { StockPill } from "./StockPill";

export function ProductCard({
  id,
  name,
  price,
  category,
  stockLevel,
  status,
  score,
  scoreLabel,
}: {
  id: string;
  name: string;
  price: number;
  category: Category;
  stockLevel: number;
  status?: Product["status"];
  score?: number;
  scoreLabel?: string;
}) {
  return (
    <Link
      href={`/products/${id}`}
      className="card flex h-full flex-col gap-3 p-3 transition duration-200 ease-out hover:-translate-y-0.5"
    >
      <ProductImage
        name={name}
        category={category}
        className="aspect-[4/3] w-full text-4xl"
      />
      <div className="flex flex-1 flex-col gap-1 px-1">
        <span className="text-sm text-muted-ink">
          {CATEGORY_LABELS[category]}
        </span>
        <h3 className="text-lg">{name}</h3>
        <div className="mt-auto flex flex-wrap items-center justify-between gap-2 pt-2">
          <span className="font-semibold">{formatMoney(price)}</span>
          <StockPill stockLevel={stockLevel} status={status} />
        </div>
      </div>
      {score !== undefined && (
        <div className="px-1 pb-1">
          <MatchScoreBar score={score} label={scoreLabel} />
        </div>
      )}
    </Link>
  );
}

export function ProductGrid({ children }: { children: React.ReactNode }) {
  return (
    <ul className="grid grid-cols-1 gap-4 min-[420px]:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
      {children}
    </ul>
  );
}
