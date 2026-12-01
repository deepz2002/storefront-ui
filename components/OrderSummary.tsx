import type { Schemas } from "@/lib/api";
import { formatDate, formatMoney } from "@/lib/format";

export function OrderSummary({ order }: { order: Schemas["Order"] }) {
  return (
    <>
      <p>
        <strong>{order.orderNumber}</strong>{" "}
        <span className="badge badge-ok">{order.status}</span>
      </p>
      <p className="muted">
        Placed {formatDate(order.createdAt)} for {order.customerEmail}
      </p>
      <div className="table-wrap">
        <table className="table">
          <thead>
            <tr>
              <th>Product</th>
              <th className="number">Price paid</th>
              <th className="number">Quantity</th>
              <th className="number">Total</th>
            </tr>
          </thead>
          <tbody>
            {order.lines.map((line) => (
              <tr key={line.productId}>
                <td>{line.productName}</td>
                <td className="number">{formatMoney(line.unitPrice)}</td>
                <td className="number">{line.quantity}</td>
                <td className="number">{formatMoney(line.lineTotal)}</td>
              </tr>
            ))}
          </tbody>
          <tfoot>
            <tr>
              <th colSpan={3}>Subtotal</th>
              <th className="number">{formatMoney(order.subtotal)}</th>
            </tr>
          </tfoot>
        </table>
      </div>
    </>
  );
}
