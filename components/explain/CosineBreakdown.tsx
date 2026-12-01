import type { ExplainResponse } from "@/lib/types";

const number = (value: number) => value.toFixed(4);

export function CosineBreakdown({
  result,
}: {
  result: ExplainResponse["topResults"][number];
}) {
  const computed = result.dotProduct / (result.queryNorm * result.productNorm);
  const unitLength =
    Math.abs(result.queryNorm - 1) < 1e-3 &&
    Math.abs(result.productNorm - 1) < 1e-3;
  const rows = [
    ["Dot product, A · B", number(result.dotProduct)],
    ["Query length, ‖A‖", number(result.queryNorm)],
    ["Product length, ‖B‖", number(result.productNorm)],
    ["Result, cos(θ)", number(computed)],
  ];

  return (
    <section className="space-y-3">
      <h3 className="text-xl">How the score is calculated</h3>
      <p className="rounded-card bg-surface-2 p-4 text-center font-serif text-lg">
        cos(θ) = (A · B) / (‖A‖ × ‖B‖)
      </p>
      <p>
        Worked example for the top result, <strong>{result.name}</strong>:
      </p>
      <dl className="overflow-hidden rounded-card border border-line">
        {rows.map(([label, value]) => (
          <div
            key={label}
            className="flex justify-between gap-4 px-4 py-2 even:bg-surface-2 last:font-semibold"
          >
            <dt>{label}</dt>
            <dd className="tabular-nums">{value}</dd>
          </div>
        ))}
      </dl>
      {unitLength && (
        <p className="text-sm text-muted-ink">
          Both vectors are scaled to length 1, so the score equals the dot product.
        </p>
      )}
    </section>
  );
}
