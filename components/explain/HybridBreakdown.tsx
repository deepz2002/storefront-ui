import { ArrowDown, ArrowUp, Minus } from "lucide-react";

import { formatScore } from "@/lib/format";
import type { HybridExplanation } from "@/lib/types";

type Result = HybridExplanation["results"][number];

const percent = (weight: number) => `${Math.round(weight * 100)}%`;
const share = (value: number) => `${Math.max(0, Math.min(1, value)) * 100}%`;

/** How much keywords moved a product, compared with ranking by meaning alone. */
function Movement({ result }: { result: Result }) {
  const places = result.semanticRank - result.rank;
  const Icon = places > 0 ? ArrowUp : places < 0 ? ArrowDown : Minus;
  const text =
    places === 0
      ? "Same place as by meaning"
      : `${places > 0 ? "Up" : "Down"} ${Math.abs(places)} from meaning only`;
  return (
    <span className="inline-flex items-center gap-1 text-sm text-muted-ink">
      <Icon aria-hidden className="h-4 w-4" />
      {text}
    </span>
  );
}

function WorkedExample({
  result,
  hybrid,
}: {
  result: Result;
  hybrid: HybridExplanation;
}) {
  const parts = [
    {
      label: "Meaning",
      weight: hybrid.vectorWeight,
      value: result.vectorScore,
    },
    {
      label: "Keywords",
      weight: hybrid.keywordWeight,
      value: result.keywordScore,
    },
  ];
  return (
    <div className="space-y-2">
      <p>
        Worked example for the top result, <strong>{result.name}</strong>:
      </p>
      <dl className="overflow-hidden rounded-card border border-line">
        {parts.map(({ label, weight, value }) => (
          <div
            key={label}
            className="flex flex-wrap justify-between gap-x-4 px-4 py-2 even:bg-surface-2"
          >
            <dt>{label}</dt>
            <dd className="tabular-nums">
              {weight.toFixed(2)} × {value.toFixed(4)} ={" "}
              {(weight * value).toFixed(4)}
            </dd>
          </div>
        ))}
        <div className="flex justify-between gap-4 border-t border-line px-4 py-2 font-semibold">
          <dt>Combined score</dt>
          <dd className="tabular-nums">{result.score.toFixed(4)}</dd>
        </div>
      </dl>
    </div>
  );
}

export function HybridBreakdown({
  hybrid,
  minScore,
}: {
  hybrid: HybridExplanation;
  minScore: number;
}) {
  const [first] = hybrid.results;
  const total = hybrid.queryWords.length;

  return (
    <section className="space-y-4">
      <h3 className="text-xl">How the combined score is built</h3>
      <p>
        Results are ranked by {percent(hybrid.vectorWeight)} meaning and{" "}
        {percent(hybrid.keywordWeight)} keywords. Meaning is the cosine score;
        keywords is the share of your words found in a product&apos;s name or
        tags.
      </p>
      <p className="rounded-card bg-surface-2 p-4 text-center font-serif text-lg">
        score = {hybrid.vectorWeight} × meaning + {hybrid.keywordWeight} ×
        keywords
      </p>

      <div className="flex flex-wrap items-center gap-2">
        <span className="text-sm text-muted-ink">Words counted:</span>
        {total === 0 ? (
          <span className="text-sm">
            none, so every keyword score is zero
          </span>
        ) : (
          <ul className="flex flex-wrap gap-2">
            {hybrid.queryWords.map((word) => (
              <li key={word} className="pill break-all bg-surface-2">
                {word}
              </li>
            ))}
          </ul>
        )}
      </div>

      {!first ? (
        <p className="text-muted-ink">
          No product reached the meaning cutoff ({minScore}), so there is nothing
          to combine.
        </p>
      ) : (
        <>
          <WorkedExample result={first} hybrid={hybrid} />

          <div className="flex flex-wrap gap-4 text-sm" aria-hidden>
            <span className="inline-flex items-center gap-2">
              <span className="h-3 w-3 rounded-full bg-sage" /> Meaning
            </span>
            <span className="inline-flex items-center gap-2">
              <span className="h-3 w-3 rounded-full bg-accent" /> Keywords
            </span>
          </div>

          <ol className="space-y-3">
            {hybrid.results.map((r) => (
              <li
                key={r.productId}
                className="space-y-2 rounded-card border border-line p-4"
              >
                <p className="flex items-baseline justify-between gap-3">
                  <span className="font-medium">
                    {r.rank}. {r.name}
                  </span>
                  <span className="font-semibold tabular-nums">
                    {formatScore(r.score)}
                  </span>
                </p>
                {/* each colour is that part's contribution to the score */}
                <div
                  aria-hidden
                  className="flex h-3 overflow-hidden rounded-full bg-surface-2"
                >
                  <span
                    className="bg-sage"
                    style={{ width: share(hybrid.vectorWeight * r.vectorScore) }}
                  />
                  <span
                    className="bg-accent"
                    style={{
                      width: share(hybrid.keywordWeight * r.keywordScore),
                    }}
                  />
                </div>
                <p className="text-sm">
                  Meaning {formatScore(r.vectorScore)} · Keywords{" "}
                  {formatScore(r.keywordScore)} ({r.matchedWords.length} of{" "}
                  {total}
                  {r.matchedWords.length > 0 &&
                    `: ${r.matchedWords.join(", ")}`}
                  )
                </p>
                <Movement result={r} />
              </li>
            ))}
          </ol>
          <p className="text-sm text-muted-ink">
            The cutoff ({minScore}) applies to the meaning score. Keywords only
            reorder products that passed it.
          </p>
        </>
      )}
    </section>
  );
}
