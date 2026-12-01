"use client";

import {
  Bar,
  BarChart,
  Cell,
  LabelList,
  ReferenceLine,
  ResponsiveContainer,
  XAxis,
  YAxis,
} from "recharts";

import { formatScore, truncate } from "@/lib/format";
import type { ExplainResponse } from "@/lib/types";

const TICK = { fill: "rgb(var(--muted-ink))", fontSize: 12 };

export function SimilarityBars({
  results,
  minScore,
}: {
  results: ExplainResponse["topResults"];
  minScore: number;
}) {
  const data = [...results]
    .sort((a, b) => b.score - a.score)
    .map((r) => ({ ...r, label: truncate(r.name, 18) }));

  return (
    <section>
      <h3 className="mb-2 text-xl">Similarity ranking</h3>
      <div aria-hidden style={{ height: data.length * 44 + 56 }}>
        <ResponsiveContainer width="100%" height="100%">
          <BarChart
            data={data}
            layout="vertical"
            margin={{ top: 18, right: 44, bottom: 0, left: 0 }}
          >
            <XAxis type="number" domain={[0, 1]} ticks={[0, 0.25, 0.5, 0.75, 1]} tick={TICK} />
            <YAxis
              type="category"
              dataKey="label"
              width={128}
              tick={TICK}
              interval={0}
            />
            <Bar
              dataKey="score"
              barSize={20}
              radius={[0, 8, 8, 0]}
              isAnimationActive={false}
            >
              {data.map((r) => (
                <Cell
                  key={r.productId}
                  fill={
                    r.score >= minScore ? "rgb(var(--sage))" : "rgb(var(--amber))"
                  }
                />
              ))}
              <LabelList
                dataKey="score"
                position="right"
                formatter={formatScore}
                fill="rgb(var(--ink))"
                fontSize={12}
              />
            </Bar>
            <ReferenceLine
              x={minScore}
              stroke="rgb(var(--ink))"
              strokeDasharray="5 4"
              label={{ value: "cutoff", position: "top", ...TICK }}
            />
          </BarChart>
        </ResponsiveContainer>
      </div>
      {/* the same facts for screen readers */}
      <ol className="sr-only">
        {data.map((r) => (
          <li key={r.productId}>
            {r.name}: {formatScore(r.score)},{" "}
            {r.score >= minScore ? "above" : "below"} the cutoff
          </li>
        ))}
      </ol>
      <p className="text-sm text-muted-ink">
        Green bars reach the cutoff ({minScore}); amber bars fall below it.
      </p>
    </section>
  );
}
