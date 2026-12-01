"use client";

import { motion } from "framer-motion";
import { X } from "lucide-react";
import dynamic from "next/dynamic";
import { useEffect, useRef } from "react";

import type { ExplainResponse } from "@/lib/types";
import type { RequestState } from "@/lib/useRequest";

import { ErrorState } from "../ErrorState";
import { ExplainSkeleton } from "../Skeletons";
import { CosineBreakdown } from "./CosineBreakdown";
import { Fingerprint } from "./Fingerprint";
import { HybridBreakdown } from "./HybridBreakdown";

// the charting library is only downloaded when the modal is opened
const chartLoading = () => <div className="h-72 animate-pulse rounded-card bg-surface-2" />;
const VectorScatter = dynamic(
  () => import("./VectorScatter").then((m) => m.VectorScatter),
  { ssr: false, loading: chartLoading },
);
const SimilarityBars = dynamic(
  () => import("./SimilarityBars").then((m) => m.SimilarityBars),
  { ssr: false, loading: chartLoading },
);

const FOCUSABLE =
  'a[href], button:not([disabled]), input, select, textarea, [tabindex]:not([tabindex="-1"])';

/** Locks page scroll, keeps focus inside `ref`, and closes on Escape. */
function useDialog(ref: React.RefObject<HTMLElement>, onClose: () => void) {
  const close = useRef(onClose);
  close.current = onClose;

  useEffect(() => {
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    ref.current?.focus();

    function onKeyDown(event: KeyboardEvent) {
      const dialog = ref.current;
      if (!dialog) return;
      if (event.key === "Escape") {
        event.preventDefault();
        close.current();
        return;
      }
      if (event.key !== "Tab") return;
      const items = Array.from(dialog.querySelectorAll<HTMLElement>(FOCUSABLE));
      if (items.length === 0) return;
      const first = items[0];
      const last = items[items.length - 1];
      const active = document.activeElement;
      const outside = !dialog.contains(active) || active === dialog;
      if (event.shiftKey && (outside || active === first)) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && (outside || active === last)) {
        event.preventDefault();
        first.focus();
      }
    }

    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = overflow;
    };
  }, [ref]);
}

export function ExplainModal({
  state,
  onRetry,
  onClose,
}: {
  state: RequestState<ExplainResponse>;
  onRetry: () => void;
  onClose: () => void;
}) {
  const dialog = useRef<HTMLDivElement>(null);
  useDialog(dialog, onClose);

  return (
    <motion.div
      className="fixed inset-0 z-50 flex items-end justify-center bg-ink/35 backdrop-blur-sm md:items-center md:p-6"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.2, ease: "easeOut" }}
      // a click on the backdrop itself, not one that started inside the dialog
      onMouseDown={(event) => event.target === event.currentTarget && onClose()}
    >
      <motion.div
        ref={dialog}
        role="dialog"
        aria-modal="true"
        aria-labelledby="explain-title"
        tabIndex={-1}
        className="flex h-[100dvh] w-full flex-col overflow-hidden bg-surface shadow-soft md:h-auto md:max-h-[90vh] md:max-w-[900px] md:rounded-card"
        initial={{ y: 24 }}
        animate={{ y: 0 }}
        exit={{ y: 24 }}
        transition={{ duration: 0.2, ease: "easeOut" }}
      >
        <header className="flex items-center justify-between gap-3 border-b border-line px-4 py-3 sm:px-6">
          <h2 id="explain-title" className="text-2xl">
            How did this match?
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full hover:bg-surface-2"
          >
            <X aria-hidden className="h-5 w-5" />
          </button>
        </header>

        {/* focusable, so that it can be scrolled with the keyboard */}
        <div
          className="space-y-8 overflow-y-auto overflow-x-hidden px-4 py-5 sm:px-6"
          tabIndex={0}
          role="region"
          aria-label="Explanation"
        >
          {state.status === "loading" && <ExplainSkeleton />}
          {state.status === "error" && (
            <ErrorState
              title="Couldn't load the explanation"
              message={state.error.message}
              onRetry={onRetry}
            />
          )}
          {state.status === "success" && <Explanation data={state.data} />}
        </div>
      </motion.div>
    </motion.div>
  );
}

function Explanation({ data }: { data: ExplainResponse }) {
  const stats = [
    ["model", data.model],
    ["dimensions", data.dimensions],
    ["top_k", data.topK],
    ["min_score", data.minScore],
    ["products compared", data.productsCompared],
    ["latency", `${data.latencyMs} ms`],
  ];
  const first = data.topResults[0];

  return (
    <>
      <section className="space-y-3">
        <p>
          Your query <q className="[overflow-wrap:anywhere]">{data.query}</q> was turned into a {data.dimensions}-number
          vector and compared with every available product using cosine
          similarity. Top-K = {data.topK}, cutoff = {data.minScore}.
        </p>
        <ul className="flex flex-wrap gap-2">
          {stats.map(([label, value]) => (
            <li key={label} className="pill break-all bg-surface-2 py-1">
              <span className="text-muted-ink">{label}</span>
              <span>{value}</span>
            </li>
          ))}
        </ul>
      </section>

      {data.hybrid && (
        <>
          <HybridBreakdown hybrid={data.hybrid} minScore={data.minScore} />
          <p className="rounded-card bg-accent-soft p-4">
            The sections below show the <strong>meaning</strong> score on its own:
            the cosine half of the combined score.
          </p>
        </>
      )}

      {!first ? (
        <p className="text-muted-ink">
          Nothing to compare yet: no products have been indexed.
        </p>
      ) : (
        <>
          <VectorScatter query={data.queryPoint} points={data.points} />
          <SimilarityBars results={data.topResults} minScore={data.minScore} />
          <CosineBreakdown result={first} />
          <Fingerprint
            query={data.fingerprint.query}
            product={data.fingerprint.top1}
            productName={first.name}
          />
        </>
      )}
    </>
  );
}
