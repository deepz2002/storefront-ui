import { formatScore } from "@/lib/format";

export function MatchScoreBar({
  score,
  label = "Match",
}: {
  score: number;
  label?: string;
}) {
  const width = `${Math.max(0, Math.min(1, score)) * 100}%`;
  return (
    <div
      className="flex items-center gap-2 text-sm text-muted-ink"
      role="img"
      aria-label={`${label} score ${formatScore(score)}`}
    >
      <span>{label}</span>
      <span className="h-1.5 flex-1 overflow-hidden rounded-full bg-surface-2">
        <span className="block h-full rounded-full bg-sage" style={{ width }} />
      </span>
      <span className="tabular-nums">{formatScore(score)}</span>
    </div>
  );
}
