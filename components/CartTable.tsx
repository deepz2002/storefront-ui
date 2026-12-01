import Link from "next/link";

import type { ErrorDetails } from "@/lib/api";
import { type CartLine, MAX_QUANTITY } from "@/lib/cart";
import { formatMoney } from "@/lib/format";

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
    <div className="table-wrap">
      <table className="table">
        <thead>
          <tr>
            <th>Product</th>
            <th className="number">Price</th>
            <th>Quantity</th>
            <th className="number">Total</th>
            <th aria-label="Actions" />
          </tr>
        </thead>
        <tbody>
          {lines.map((line) => {
            const rejected = problem?.productId === line.productId;
            const available = rejected ? problem?.available : undefined;
            // the warning goes away once the quantity fits
            const tooMany = available != null && line.quantity > available;

            return (
              <tr key={line.productId}>
                <td>
                  <Link href={`/products/${line.productId}`}>{line.name}</Link>
                  {tooMany && (
                    <p className="state-bad">
                      {available > 0 ? `Only ${available} left` : "Sold out"}{" "}
                      {available > 0 && (
                        <button
                          type="button"
                          className="link-button"
                          onClick={() =>
                            onQuantityChange(line.productId, available)
                          }
                        >
                          Change to {available}
                        </button>
                      )}
                    </p>
                  )}
                  {rejected && available == null && (
                    <p className="state-bad">No longer available</p>
                  )}
                </td>
                <td className="number">{formatMoney(line.price)}</td>
                <td>
                  <input
                    className="input input-quantity"
                    type="number"
                    min={1}
                    max={MAX_QUANTITY}
                    value={line.quantity}
                    aria-label={`Quantity of ${line.name}`}
                    disabled={disabled}
                    onChange={(event) => {
                      const value = Number(event.target.value);
                      if (value >= 1) onQuantityChange(line.productId, value);
                    }}
                  />
                </td>
                <td className="number">
                  {formatMoney(line.price * line.quantity)}
                </td>
                <td>
                  <button
                    type="button"
                    className="link-button"
                    disabled={disabled}
                    onClick={() => onRemove(line.productId)}
                  >
                    Remove
                  </button>
                </td>
              </tr>
            );
          })}
        </tbody>
        <tfoot>
          <tr>
            <th colSpan={3}>Subtotal</th>
            <th className="number">{formatMoney(subtotal)}</th>
            <th />
          </tr>
        </tfoot>
      </table>
    </div>
  );
}
