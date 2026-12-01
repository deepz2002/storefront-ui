"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

import { OrderLookupForm } from "@/components/OrderLookupForm";
import { Loading } from "@/components/States";
import { readOrderEmail, saveOrderEmail } from "@/lib/orderEmail";

export default function OrdersPage() {
  const router = useRouter();
  // undefined until session storage has been read
  const [savedEmail, setSavedEmail] = useState<string>();

  useEffect(() => setSavedEmail(readOrderEmail() ?? ""), []);

  return (
    <>
      <h1>My orders</h1>
      {savedEmail === undefined ? (
        <Loading />
      ) : (
        <OrderLookupForm
          initialEmail={savedEmail}
          onSubmit={(orderNumber, email) => {
            saveOrderEmail(email);
            router.push(`/orders/${encodeURIComponent(orderNumber)}`);
          }}
        />
      )}
    </>
  );
}
