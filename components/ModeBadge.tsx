import { Sparkles, TriangleAlert } from "lucide-react";

import type { SearchMode } from "@/lib/types";

export function ModeBadge({ mode }: { mode: SearchMode }) {
  if (mode === "KEYWORD_FALLBACK") {
    return (
      <span className="pill bg-amber/15 py-1 text-amber-ink">
        <TriangleAlert aria-hidden className="h-4 w-4 shrink-0" />
        Keyword mode: semantic search unavailable
      </span>
    );
  }
  return (
    <span className="pill bg-sage/15 py-1 text-sage-ink">
      <Sparkles aria-hidden className="h-4 w-4 shrink-0" />
      {mode === "HYBRID" ? "Semantic + keywords" : "Semantic"}
    </span>
  );
}
