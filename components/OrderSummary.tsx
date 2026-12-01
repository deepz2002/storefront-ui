import { formatDate, formatMoney } from "@/lib/format";
import type { Order } from "@/lib/types";

export function OrderSummary({ order }: { order: Order }) {
  return (
    <section className="card">
      <header className="space-y-2 border-b border-line p-5">
        <p className="text-sm text-muted-ink">Order number</p>
        <p className="break-all font-serif text-2xl font-semibold sm:text-3xl">
          {order.orderNumber}
        </p>
        <p className="flex flex-wrap items-center gap-3">
          <span className="pill bg-sage/15 text-sage-ink">{order.status}</span>
          <span className="break-all text-sm text-muted-ink">
            Placed {formatDate(order.createdAt)} for {order.customerEmail}
          </span>
        </p>
      </header>
      <ul>
        {order.lines.map((line) => (
          <li
            key={line.productId}
            className="flex items-start justify-between gap-4 border-b border-line px-5 py-4 even:bg-surface-2"
          >
            <div>
              <p className="font-medium">{line.productName}</p>
              <p className="text-sm text-muted-ink">
                {line.quantity} × {formatMoney(line.unitPrice)} at order time
              </p>
            </div>
            <span className="tabular-nums">{formatMoney(line.lineTotal)}</span>
          </li>
        ))}
      </ul>
      <p className="flex justify-between p-5 text-lg font-semibold">
        <span>Subtotal</span>
        <span className="tabular-nums">{formatMoney(order.subtotal)}</span>
      </p>
    </section>
  );
}
