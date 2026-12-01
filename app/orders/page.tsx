"use client";

import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";

import { EmptyState } from "@/components/EmptyState";
import { ErrorState } from "@/components/ErrorState";
import { OrderHistoryForm, OrderList } from "@/components/OrderHistory";
import { OrderLookupForm } from "@/components/OrderLookupForm";
import { Pagination } from "@/components/Pagination";
import { ListSkeleton } from "@/components/Skeletons";
import { shop } from "@/lib/api";
import { readOrderEmail, saveOrderEmail } from "@/lib/orderEmail";
import { useRequest } from "@/lib/useRequest";

export default function OrdersPage() {
  const router = useRouter();
  // undefined until session storage has been read
  const [savedEmail, setSavedEmail] = useState<string>();
  const [historyEmail, setHistoryEmail] = useState<string>();

  useEffect(() => {
    const email = readOrderEmail();
    setSavedEmail(email ?? "");
    if (email) setHistoryEmail(email);
  }, []);

  return (
    <div className="page">
      <h1 className="mb-6 text-3xl">My orders</h1>
      {savedEmail === undefined ? (
        <ListSkeleton label="Loading" />
      ) : (
        <div className="grid gap-6 lg:grid-cols-2 lg:items-start">
          <OrderLookupForm
            initialEmail={savedEmail}
            onSubmit={(orderNumber, email) => {
              saveOrderEmail(email);
              router.push(`/orders/${encodeURIComponent(orderNumber)}`);
            }}
          />
          <div className="space-y-4">
            <OrderHistoryForm
              initialEmail={savedEmail}
              onSubmit={(email) => {
                saveOrderEmail(email);
                setHistoryEmail(email);
              }}
            />
            {historyEmail && (
              <History key={historyEmail} email={historyEmail} />
            )}
          </div>
        </div>
      )}
    </div>
  );
}

function History({ email }: { email: string }) {
  const [page, setPage] = useState(1);
  const load = useCallback(() => shop.listOrders(email, page), [email, page]);
  const { state, reload } = useRequest(load);

  if (state.status === "loading") {
    return <ListSkeleton label="Loading your orders" />;
  }
  if (state.status === "error") {
    const message =
      state.error.status === 422
        ? "Enter a valid email address."
        : state.error.message;
    return <ErrorState message={message} onRetry={reload} />;
  }
  if (state.data.items.length === 0) {
    return (
      <EmptyState title="No orders yet.">
        <p className="break-all text-muted-ink">Nothing found for {email}.</p>
      </EmptyState>
    );
  }
  return (
    <>
      <OrderList orders={state.data.items} onOpen={() => saveOrderEmail(email)} />
      <Pagination
        page={page}
        pageSize={state.data.pageSize}
        total={state.data.total}
        onPage={setPage}
      />
    </>
  );
}
