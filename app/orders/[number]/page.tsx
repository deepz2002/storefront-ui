"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";

import { OrderLookupForm } from "@/components/OrderLookupForm";
import { OrderSummary } from "@/components/OrderSummary";
import { ErrorPanel, Loading } from "@/components/States";
import { api } from "@/lib/api";
import { readOrderEmail, saveOrderEmail } from "@/lib/orderEmail";
import { useRequest } from "@/lib/useRequest";

export default function OrderPage({
  params,
  searchParams,
}: {
  params: { number: string };
  searchParams: { placed?: string };
}) {
  // undefined until session storage has been read, null if there is none
  const [email, setEmail] = useState<string | null>();

  useEffect(() => setEmail(readOrderEmail()), []);

  return (
    <>
      <h1>{searchParams.placed ? "Order confirmed" : "Order details"}</h1>
      {email === undefined && <Loading />}
      {email === null && (
        <>
          <p>Enter the email used for this order.</p>
          <Lookup number={params.number} onEmail={setEmail} />
        </>
      )}
      {email && (
        <Order number={params.number} email={email} onEmail={setEmail} />
      )}
      <p>
        <Link href="/">Continue shopping</Link>
      </p>
    </>
  );
}

function Order({
  number,
  email,
  onEmail,
}: {
  number: string;
  email: string;
  onEmail: (email: string) => void;
}) {
  const load = useCallback(
    () =>
      api.get("/orders/{order_ref}", {
        path: { order_ref: number },
        query: { customerEmail: email },
      }),
    [number, email],
  );
  const { state, reload } = useRequest(load);

  if (state.status === "loading") return <Loading label="Loading order…" />;
  if (state.status === "success") return <OrderSummary order={state.data} />;
  if (state.error.status !== 404 && state.error.status !== 422) {
    return <ErrorPanel error={state.error} onRetry={reload} />;
  }
  return (
    <>
      <p className="state-bad" role="alert">
        No order matches that number and email.
      </p>
      <Lookup number={number} email={email} onEmail={onEmail} />
    </>
  );
}

function Lookup({
  number,
  email,
  onEmail,
}: {
  number: string;
  email?: string;
  onEmail: (email: string) => void;
}) {
  const router = useRouter();

  return (
    <OrderLookupForm
      initialNumber={number}
      initialEmail={email}
      onSubmit={(orderNumber, newEmail) => {
        saveOrderEmail(newEmail);
        onEmail(newEmail);
        if (orderNumber !== number) {
          router.push(`/orders/${encodeURIComponent(orderNumber)}`);
        }
      }}
    />
  );
}
