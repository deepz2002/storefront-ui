"use client";

import { useState } from "react";

export function OrderLookupForm({
  initialNumber = "",
  initialEmail = "",
  onSubmit,
}: {
  initialNumber?: string;
  initialEmail?: string;
  onSubmit: (orderNumber: string, email: string) => void;
}) {
  const [orderNumber, setOrderNumber] = useState(initialNumber);
  const [email, setEmail] = useState(initialEmail);

  return (
    <form
      className="card flex flex-col gap-4 p-5"
      onSubmit={(event) => {
        event.preventDefault();
        const number = orderNumber.trim().toUpperCase();
        if (number) onSubmit(number, email.trim());
      }}
    >
      <h2 className="text-xl">Find an order</h2>
      <label className="flex flex-col gap-1 font-medium">
        Order number
        <input
          className="input font-normal"
          required
          maxLength={64}
          placeholder="SS-20261201-1A2B3C4D"
          value={orderNumber}
          onChange={(event) => setOrderNumber(event.target.value)}
        />
      </label>
      <label className="flex flex-col gap-1 font-medium">
        Email
        <input
          className="input font-normal"
          type="email"
          required
          autoComplete="email"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
        />
      </label>
      <button type="submit" className="btn-primary">
        Find order
      </button>
    </form>
  );
}
