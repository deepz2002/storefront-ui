"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

import { CartTable } from "@/components/CartTable";
import { CheckoutForm } from "@/components/CheckoutForm";
import { Loading } from "@/components/States";
import { api, type ApiError } from "@/lib/api";
import { useCart } from "@/lib/cart";
import { readOrderEmail, saveOrderEmail } from "@/lib/orderEmail";
import { toApiError } from "@/lib/useRequest";

function checkoutMessage(error: ApiError): string {
  if (
    error.code === "VALIDATION_ERROR" &&
    error.message.includes("customerEmail")
  ) {
    return "Enter a valid email address.";
  }
  return error.message;
}

export default function CartPage() {
  const router = useRouter();
  const cart = useCart();
  const [email, setEmail] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<ApiError>();

  useEffect(() => setEmail(readOrderEmail() ?? ""), []);

  // a message about one line goes away once that line is fixed or removed
  const rejected = error?.details;
  const resolved =
    !!rejected?.productId &&
    !cart.lines.some(
      (line) =>
        line.productId === rejected.productId &&
        (rejected.available == null || line.quantity > rejected.available),
    );

  async function placeOrder() {
    setSubmitting(true);
    setError(undefined);
    try {
      const order = await api.post("/orders", {
        customerEmail: email.trim(),
        lines: cart.lines.map(({ productId, quantity }) => ({
          productId,
          quantity,
        })),
      });
      saveOrderEmail(order.customerEmail);
      router.push(`/orders/${order.orderNumber}?placed=1`);
      cart.clear(); // `submitting` stays true until this page is left
    } catch (caught) {
      setError(toApiError(caught));
      setSubmitting(false);
    }
  }

  if (!cart.ready) return <Loading label="Loading your cart…" />;

  if (cart.lines.length === 0) {
    return submitting ? (
      <Loading label="Opening your confirmation…" />
    ) : (
      <>
        <h1>Your cart</h1>
        <p className="muted">
          Your cart is empty. <Link href="/">Browse products</Link>
        </p>
      </>
    );
  }

  return (
    <>
      <h1>Your cart</h1>
      <CartTable
        lines={cart.lines}
        subtotal={cart.subtotal}
        problem={error?.details}
        disabled={submitting}
        onQuantityChange={cart.setQuantity}
        onRemove={cart.remove}
      />
      <CheckoutForm
        email={email}
        submitting={submitting}
        error={error && !resolved ? checkoutMessage(error) : undefined}
        onEmailChange={setEmail}
        onSubmit={placeOrder}
      />
    </>
  );
}
