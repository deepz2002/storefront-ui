import type { Schemas } from "@/lib/api";
import { formatMoney } from "@/lib/format";

import { isSoldOut, StockBadge } from "./StockBadge";

export function ProductDetail({
  product,
  quantity,
  maxQuantity,
  onQuantityChange,
  onAdd,
}: {
  product: Schemas["Product"];
  /** Raw input text, so the field can be cleared while typing. */
  quantity: string;
  maxQuantity: number;
  onQuantityChange: (value: string) => void;
  onAdd: () => void;
}) {
  const parsed = Number(quantity);
  const valid =
    Number.isInteger(parsed) && parsed >= 1 && parsed <= maxQuantity;

  return (
    <article className="detail">
      <span className="card-category">{product.category}</span>
      <h1>{product.name}</h1>
      <p className="price">{formatMoney(product.price)}</p>
      <StockBadge product={product} />
      <p className="detail-text">{product.description}</p>
      <p className="muted">SKU {product.sku}</p>

      <form
        className="row"
        onSubmit={(event) => {
          event.preventDefault();
          if (valid) onAdd();
        }}
      >
        <label>
          Quantity{" "}
          <input
            className="input input-quantity"
            type="number"
            min={1}
            max={maxQuantity}
            value={quantity}
            onChange={(event) => onQuantityChange(event.target.value)}
            disabled={isSoldOut(product)}
          />
        </label>
        <button
          type="submit"
          className="button button-primary"
          disabled={isSoldOut(product) || !valid}
        >
          Add to order
        </button>
      </form>
    </article>
  );
}
