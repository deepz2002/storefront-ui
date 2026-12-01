"use client";

import { AnimatePresence } from "framer-motion";
import { useCallback, useRef, useState } from "react";

import { EmptyState } from "@/components/EmptyState";
import { ErrorState } from "@/components/ErrorState";
import { ExplainButton } from "@/components/explain/ExplainButton";
import { ExplainModal } from "@/components/explain/ExplainModal";
import { HybridToggle } from "@/components/HybridToggle";
import { ModeBadge } from "@/components/ModeBadge";
import { ProductCard, ProductGrid } from "@/components/ProductCard";
import { ProductGridSkeleton } from "@/components/Skeletons";
import { SuggestionChips } from "@/components/SuggestionChips";
import { shop } from "@/lib/api";
import { useHybridPreference } from "@/lib/hybrid";
import { MAX_QUERY_LENGTH } from "@/lib/search";
import type { SearchMode } from "@/lib/types";
import { useRequest } from "@/lib/useRequest";

const LIMIT = 12;
const EXPLAIN_TOP_K = 5;

const SCORE_LABELS: Record<SearchMode, string> = {
  SEMANTIC: "Match",
  HYBRID: "Combined",
  KEYWORD_FALLBACK: "Keywords",
};

export default function SearchPage({
  searchParams,
}: {
  searchParams: { q?: string | string[] };
}) {
  const raw = [searchParams.q ?? ""].flat()[0];
  const query = raw.trim().slice(0, MAX_QUERY_LENGTH);
  const [preference, setPreference] = useHybridPreference();

  return (
    <div className="page">
      {query && preference === undefined ? (
        // wait for the saved choice, so that only one search is sent
        <ProductGridSkeleton count={4} />
      ) : query ? (
        // a new query starts with fresh state, including a closed modal
        <Results
          key={query}
          query={query}
          preference={preference ?? null}
          onPreferenceChange={setPreference}
        />
      ) : (
        <EmptyState title="What are you looking for?">
          <p className="text-muted-ink">Try one of these:</p>
          <SuggestionChips />
        </EmptyState>
      )}
    </div>
  );
}

function Results({
  query,
  preference,
  onPreferenceChange,
}: {
  query: string;
  /** The shopper's choice, or null to follow the API's default. */
  preference: boolean | null;
  onPreferenceChange: (hybrid: boolean) => void;
}) {
  const load = useCallback(
    () => shop.search(query, LIMIT, preference ?? undefined),
    [query, preference],
  );
  const { state, reload } = useRequest(load);
  const [explaining, setExplaining] = useState(false);
  const explainButton = useRef<HTMLButtonElement>(null);
  const data = state.status === "success" ? state.data : undefined;
  const fallback = data?.searchMode === "KEYWORD_FALLBACK";
  const hybridOn = !fallback && (preference ?? data?.searchMode === "HYBRID");

  const closeExplainer = useCallback(() => {
    setExplaining(false);
    explainButton.current?.focus();
  }, []);

  return (
    <>
      <header className="mb-6 space-y-3">
        <h1 className="text-3xl [overflow-wrap:anywhere]">Results for “{query}”</h1>
        {/* outside the loading states, so it keeps keyboard focus */}
        <HybridToggle
          checked={hybridOn}
          disabled={fallback}
          onChange={onPreferenceChange}
        />
        <div className="flex min-h-11 flex-wrap items-center gap-3">
          {data && (
            <>
              <p className="text-muted-ink" role="status">
                {data.results.length}{" "}
                {data.results.length === 1 ? "result" : "results"}
              </p>
              <ModeBadge mode={data.searchMode} />
              {/* keyword mode has no vectors to explain */}
              {data.searchMode !== "KEYWORD_FALLBACK" && (
                <span className="sm:ml-auto">
                  <ExplainButton
                    ref={explainButton}
                    onClick={() => setExplaining(true)}
                  />
                </span>
              )}
            </>
          )}
        </div>
      </header>

      {state.status === "loading" && <ProductGridSkeleton count={4} />}
      {state.status === "error" && (
        <ErrorState message={state.error.message} onRetry={reload} />
      )}

      {data && data.matchQuality === "WEAK" && (
        <p className="mb-5 rounded-card border border-amber/40 bg-amber/10 p-4 text-amber-ink">
          No exact match. Are you looking for one of these?
        </p>
      )}
      {data &&
        (data.matchQuality === "NONE" || data.results.length === 0 ? (
          <EmptyState title={`We couldn't find anything for '${query}'`}>
            <p className="text-muted-ink">Try one of these instead:</p>
            <SuggestionChips />
          </EmptyState>
        ) : (
          <>
            <h2 className="sr-only">Matching products</h2>
            <ProductGrid>
              {data.results.map((r) => (
                <li key={r.productId}>
                  <ProductCard
                    id={r.productId}
                    name={r.name}
                    price={r.price}
                    category={r.category}
                    stockLevel={r.stockLevel}
                    score={r.score}
                    scoreLabel={SCORE_LABELS[data.searchMode]}
                  />
                </li>
              ))}
            </ProductGrid>
          </>
        ))}

      <AnimatePresence>
        {explaining && (
          <Explainer
            query={query}
            hybrid={data?.searchMode === "HYBRID"}
            onClose={closeExplainer}
          />
        )}
      </AnimatePresence>
    </>
  );
}

/** Fetches the explanation only once the modal is opened. */
function Explainer({
  query,
  hybrid,
  onClose,
}: {
  query: string;
  hybrid: boolean;
  onClose: () => void;
}) {
  const load = useCallback(
    () => shop.explain(query, EXPLAIN_TOP_K, { hybrid, limit: LIMIT }),
    [query, hybrid],
  );
  const { state, reload } = useRequest(load);
  return <ExplainModal state={state} onRetry={reload} onClose={onClose} />;
}
