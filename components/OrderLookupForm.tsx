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
      className="panel form"
      onSubmit={(event) => {
        event.preventDefault();
        const number = orderNumber.trim().toUpperCase();
        if (number) onSubmit(number, email.trim());
      }}
    >
      <label>
        Order number
        <input
          className="input"
          required
          maxLength={64}
          placeholder="SS-20261201-1A2B3C4D"
          value={orderNumber}
          onChange={(event) => setOrderNumber(event.target.value)}
        />
      </label>
      <label>
        Email
        <input
          className="input"
          type="email"
          required
          autoComplete="email"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
        />
      </label>
      <button type="submit" className="button button-primary">
        Find order
      </button>
    </form>
  );
}
