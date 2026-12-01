"use client";

import { ChevronRight } from "lucide-react";
import Link from "next/link";
import { useState } from "react";

import { formatDate, formatMoney } from "@/lib/format";
import type { Order } from "@/lib/types";

export function OrderHistoryForm({
  initialEmail,
  onSubmit,
}: {
  initialEmail: string;
  onSubmit: (email: string) => void;
}) {
  const [email, setEmail] = useState(initialEmail);

  return (
    <form
      className="card flex flex-col gap-4 p-5"
      onSubmit={(event) => {
        event.preventDefault();
        onSubmit(email.trim());
      }}
    >
      <h2 className="text-xl">Order history</h2>
      <label className="flex flex-col gap-1 font-medium">
        Your email
        <input
          className="input font-normal"
          type="email"
          required
          autoComplete="email"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
        />
      </label>
      <button type="submit" className="btn-secondary">
        Show my orders
      </button>
    </form>
  );
}

export function OrderList({
  orders,
  onOpen,
}: {
  orders: Order[];
  onOpen: () => void;
}) {
  return (
    <ul className="card">
      {orders.map((order) => (
        <li key={order.id} className="border-b border-line last:border-0">
          <Link
            href={`/orders/${order.orderNumber}`}
            onClick={onOpen}
            className="flex min-h-11 items-center gap-4 p-4 transition duration-150 hover:bg-surface-2"
          >
            <span className="min-w-0 flex-1">
              <span className="block break-all font-medium">
                {order.orderNumber}
              </span>
              <span className="block text-sm text-muted-ink">
                {formatDate(order.createdAt)} ·{" "}
                {order.lines.reduce((sum, l) => sum + l.quantity, 0)} items
              </span>
            </span>
            <span className="font-semibold tabular-nums">
              {formatMoney(order.subtotal)}
            </span>
            <ChevronRight aria-hidden className="h-5 w-5 text-muted-ink" />
          </Link>
        </li>
      ))}
    </ul>
  );
}
