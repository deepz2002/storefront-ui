"use client";

import { Check, Plus } from "lucide-react";
import Link from "next/link";
import { useRef, useState } from "react";

import { formatMoney } from "@/lib/format";
import type { RelatedItem, RelatedResponse, RelatedType } from "@/lib/types";
import type { RequestState } from "@/lib/useRequest";

import { ErrorState } from "./ErrorState";
import { ProductImage } from "./ProductImage";
import { ListSkeleton } from "./Skeletons";

const TABS: { type: RelatedType; label: string }[] = [
  { type: "SIMILAR", label: "Similar items" },
  { type: "COMPLEMENT", label: "Goes well with" },
];

export function RelatedStrip({
  tab,
  state,
  onTabChange,
  onRetry,
  onAdd,
}: {
  tab: RelatedType;
  state: RequestState<RelatedResponse>;
  onTabChange: (tab: RelatedType) => void;
  onRetry: () => void;
  onAdd: (item: RelatedItem) => void;
}) {
  const buttons = useRef<(HTMLButtonElement | null)[]>([]);

  // arrow keys move between the two tabs
  function onKeyDown(event: React.KeyboardEvent, index: number) {
    const step = { ArrowRight: 1, ArrowLeft: -1 }[event.key];
    if (!step) return;
    event.preventDefault();
    const next = (index + step + TABS.length) % TABS.length;
    onTabChange(TABS[next].type);
    buttons.current[next]?.focus();
  }

  return (
    <section className="mt-14" aria-labelledby="related-heading">
      <h2 id="related-heading" className="mb-4 text-2xl">
        What else to look at
      </h2>
      <div role="tablist" aria-label="Related products" className="flex flex-wrap gap-2">
        {TABS.map(({ type, label }, index) => (
          <button
            key={type}
            ref={(node) => {
              buttons.current[index] = node;
            }}
            type="button"
            role="tab"
            id={`tab-${type}`}
            aria-selected={tab === type}
            aria-controls="related-panel"
            tabIndex={tab === type ? 0 : -1}
            onClick={() => onTabChange(type)}
            onKeyDown={(event) => onKeyDown(event, index)}
            className={`min-h-11 rounded-full border px-5 transition duration-200 ${
              tab === type
                ? "border-accent-ink bg-accent-ink text-surface"
                : "border-line bg-surface hover:bg-surface-2"
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      <div
        role="tabpanel"
        id="related-panel"
        aria-labelledby={`tab-${tab}`}
        className="mt-4"
      >
        {state.status === "loading" && <ListSkeleton label="Loading related products" />}
        {state.status === "error" && (
          <ErrorState message={state.error.message} onRetry={onRetry} />
        )}
        {state.status === "success" &&
          (state.data.items.length === 0 ? (
            <p className="text-muted-ink">Nothing to suggest yet.</p>
          ) : (
            <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {state.data.items.map((item) => (
                <RelatedCard key={item.productId} item={item} onAdd={onAdd} />
              ))}
            </ul>
          ))}
      </div>
    </section>
  );
}

function RelatedCard({
  item,
  onAdd,
}: {
  item: RelatedItem;
  onAdd: (item: RelatedItem) => void;
}) {
  const [added, setAdded] = useState(false);

  return (
    <li className="card relative flex gap-3 p-3 transition duration-200 ease-out hover:-translate-y-0.5">
      <ProductImage
        name={item.name}
        category={item.category}
        className="h-20 w-20 shrink-0 text-2xl"
      />
      <div className="flex min-w-0 flex-1 flex-col">
        {/* the link's ::after covers the card, so the whole card opens it */}
        <Link
          href={`/products/${item.productId}`}
          className="font-serif text-lg font-medium leading-tight after:absolute after:inset-0 after:rounded-card"
        >
          {item.name}
        </Link>
        <p className="mt-1 text-sm text-muted-ink">{item.reason}</p>
        <div className="mt-auto flex items-center justify-between gap-2 pt-2">
          <span className="font-semibold">{formatMoney(item.price)}</span>
          <button
            type="button"
            className="btn-secondary relative z-10 px-4 text-sm"
            aria-label={`Add ${item.name} to your order`}
            disabled={item.stockLevel === 0}
            onClick={() => {
              onAdd(item);
              setAdded(true);
              setTimeout(() => setAdded(false), 1500);
            }}
          >
            {added ? (
              <Check aria-hidden className="h-4 w-4" />
            ) : (
              <Plus aria-hidden className="h-4 w-4" />
            )}
            {added ? "Added" : "Add"}
          </button>
        </div>
        <span role="status" className="sr-only">
          {added ? `${item.name} added to your order` : ""}
        </span>
      </div>
    </li>
  );
}
