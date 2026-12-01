import { Trash2 } from "lucide-react";
import Link from "next/link";

import type { CartLine } from "@/lib/cart";
import { formatMoney } from "@/lib/format";
import type { ErrorDetails } from "@/lib/types";

import { ProductImage } from "./ProductImage";
import { QuantityStepper } from "./QuantityStepper";

export function CartTable({
  lines,
  subtotal,
  problem,
  disabled,
  onQuantityChange,
  onRemove,
}: {
  lines: CartLine[];
  subtotal: number;
  /** The line the API rejected, if the last attempt failed on one. */
  problem?: ErrorDetails | null;
  disabled: boolean;
  onQuantityChange: (productId: string, quantity: number) => void;
  onRemove: (productId: string) => void;
}) {
  return (
    <div className="card">
      <ul>
        {lines.map((line) => {
          const rejected = problem?.productId === line.productId;
          const available = rejected ? problem?.available : undefined;
          const tooMany = available != null && line.quantity > available;

          return (
            <li
              key={line.productId}
              className="flex flex-wrap items-center gap-3 border-b border-line p-4"
            >
              <ProductImage
                name={line.name}
                category={line.category}
                className="h-16 w-16 shrink-0 text-xl"
              />
              <div className="min-w-0 flex-1 basis-40">
                <Link
                  href={`/products/${line.productId}`}
                  className="inline-flex min-h-11 items-center font-serif text-lg font-medium leading-tight hover:underline"
                >
                  {line.name}
                </Link>
                <p className="text-sm text-muted-ink">
                  {formatMoney(line.price)} each
                </p>
                {tooMany && available > 0 && (
                  <button
                    type="button"
                    className="link text-sm"
                    onClick={() => onQuantityChange(line.productId, available)}
                  >
                    Change to {available}
                  </button>
                )}
                {rejected && (available == null || available === 0) && (
                  <p className="text-sm text-rose-ink">Not available</p>
                )}
              </div>
              <div className="ml-auto flex flex-wrap items-center justify-end gap-3">
                <QuantityStepper
                  label={`Quantity of ${line.name}`}
                  value={line.quantity}
                  disabled={disabled}
                  onChange={(value) => onQuantityChange(line.productId, value)}
                />
                <span className="w-20 text-right font-semibold tabular-nums">
                  {formatMoney(line.price * line.quantity)}
                </span>
                <button
                  type="button"
                  className="inline-flex h-11 w-11 items-center justify-center rounded-full text-muted-ink transition duration-150 enabled:hover:bg-surface-2 disabled:opacity-40"
                  aria-label={`Remove ${line.name}`}
                  disabled={disabled}
                  onClick={() => onRemove(line.productId)}
                >
                  <Trash2 aria-hidden className="h-5 w-5" />
                </button>
              </div>
            </li>
          );
        })}
      </ul>
      <p className="flex items-center justify-between p-4 text-lg font-semibold">
        <span>Subtotal</span>
        <span className="tabular-nums">{formatMoney(subtotal)}</span>
      </p>
    </div>
  );
}
