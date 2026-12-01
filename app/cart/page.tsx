"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";

import { CartTable } from "@/components/CartTable";
import { CheckoutForm } from "@/components/CheckoutForm";
import { EmptyState } from "@/components/EmptyState";
import { ListSkeleton } from "@/components/Skeletons";
import { shop } from "@/lib/api";
import { type CartLine, useCart } from "@/lib/cart";
import { checkoutKey, clearCheckoutKey } from "@/lib/checkout";
import { type ApiError, toApiError } from "@/lib/errors";
import { readOrderEmail, saveOrderEmail } from "@/lib/orderEmail";

function checkoutMessage(error: ApiError, lines: CartLine[]): string {
  const { productId, productName, available } = error.details ?? {};
  const name =
    productName ?? lines.find((l) => l.productId === productId)?.name;

  if (error.code === "INSUFFICIENT_STOCK" && name) {
    return available
      ? `Only ${available} left of ${name}. Adjust the quantity.`
      : `${name} is sold out. Remove it to continue.`;
  }
  if (error.code === "PRODUCT_UNAVAILABLE" && name) {
    return `${name} is no longer available. Remove it to continue.`;
  }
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
  const sending = useRef(false); // blocks a second click before re-render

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
    if (sending.current) return;
    sending.current = true;
    setSubmitting(true);
    setError(undefined);
    const lines = cart.lines.map(({ productId, quantity }) => ({
      productId,
      quantity,
    }));
    try {
      // the same key is sent again if this checkout is retried
      const order = await shop.placeOrder(
        { customerEmail: email.trim(), lines },
        checkoutKey(email, lines),
      );
      clearCheckoutKey();
      saveOrderEmail(order.customerEmail);
      router.push(`/orders/${order.orderNumber}?placed=1`);
      cart.clear(); // `submitting` stays true until this page is left
    } catch (caught) {
      const failure = toApiError(caught);
      if (failure.code === "IDEMPOTENCY_KEY_REUSED") clearCheckoutKey();
      setError(failure);
      setSubmitting(false);
      sending.current = false;
    }
  }

  let body: React.ReactNode;
  if (!cart.ready) {
    body = <ListSkeleton label="Loading your cart" />;
  } else if (cart.lines.length === 0) {
    body = submitting ? (
      <ListSkeleton label="Opening your confirmation" />
    ) : (
      <EmptyState title="Your cart is empty.">
        <Link href="/" className="btn-primary">
          Browse the shop
        </Link>
      </EmptyState>
    );
  } else {
    body = (
      <div className="grid gap-6 lg:grid-cols-[1fr_22rem] lg:items-start">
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
          error={
            error && !resolved ? checkoutMessage(error, cart.lines) : undefined
          }
          onEmailChange={setEmail}
          onSubmit={placeOrder}
        />
      </div>
    );
  }

  return (
    <div className="page">
      <h1 className="mb-6 text-3xl">Your cart</h1>
      {body}
    </div>
  );
}
