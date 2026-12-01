"use client";

import { CircleCheck } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";

import { ErrorState } from "@/components/ErrorState";
import { OrderLookupForm } from "@/components/OrderLookupForm";
import { OrderSummary } from "@/components/OrderSummary";
import { ListSkeleton } from "@/components/Skeletons";
import { shop } from "@/lib/api";
import { readOrderEmail, saveOrderEmail } from "@/lib/orderEmail";
import { useRequest } from "@/lib/useRequest";

export default function OrderPage({
  params,
  searchParams,
}: {
  params: { orderNumber: string };
  searchParams: { placed?: string };
}) {
  // undefined until session storage has been read, null if there is none
  const [email, setEmail] = useState<string | null>();
  const number = params.orderNumber;

  useEffect(() => setEmail(readOrderEmail()), []);

  return (
    <div className="page max-w-2xl space-y-5">
      {searchParams.placed ? (
        <h1 className="flex items-center gap-3 text-3xl">
          <CircleCheck aria-hidden className="h-8 w-8 text-sage" />
          Order confirmed
        </h1>
      ) : (
        <h1 className="text-3xl">Order details</h1>
      )}
      {email === undefined && <ListSkeleton label="Loading order" />}
      {email === null && (
        <>
          <p>Enter the email used for this order.</p>
          <Lookup number={number} onEmail={setEmail} />
        </>
      )}
      {email && <OrderView number={number} email={email} onEmail={setEmail} />}
      <Link href="/" className="link">
        Continue shopping
      </Link>
    </div>
  );
}

function OrderView({
  number,
  email,
  onEmail,
}: {
  number: string;
  email: string;
  onEmail: (email: string) => void;
}) {
  const load = useCallback(() => shop.getOrder(number, email), [number, email]);
  const { state, reload } = useRequest(load);

  if (state.status === "loading") return <ListSkeleton label="Loading order" />;
  if (state.status === "success") return <OrderSummary order={state.data} />;
  if (state.error.status !== 404 && state.error.status !== 422) {
    return <ErrorState message={state.error.message} onRetry={reload} />;
  }
  return (
    <>
      <p role="alert" className="rounded-card bg-rose/10 p-3 text-rose-ink">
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
