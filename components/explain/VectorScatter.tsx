"use client";

import {
  ReferenceLine,
  ResponsiveContainer,
  Scatter,
  ScatterChart,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

import { formatScore, truncate } from "@/lib/format";
import type { ExplainResponse } from "@/lib/types";

interface Datum {
  x: number;
  y: number;
  name: string;
  score?: number;
  /** Where the label sits, so it stays inside the chart. */
  anchor: "start" | "end" | "middle";
  above: boolean;
}

interface ShapeProps {
  cx?: number;
  cy?: number;
  payload?: Datum;
}

const label = (props: Datum, cx: number, cy: number, text: string) => (
  <text
    x={cx}
    y={props.above ? cy - 11 : cy + 19}
    textAnchor={props.anchor}
    fontSize={12}
    fill="rgb(var(--ink))"
    stroke="rgb(var(--surface))"
    strokeWidth={3}
    paintOrder="stroke"
  >
    {text}
  </text>
);

function OtherDot({ cx = 0, cy = 0 }: ShapeProps) {
  return <circle cx={cx} cy={cy} r={4} fill="rgb(var(--muted) / 0.45)" />;
}

function TopDot({ cx = 0, cy = 0, payload }: ShapeProps) {
  return (
    <g>
      <circle cx={cx} cy={cy} r={6} fill="rgb(var(--sage))" />
      {payload && label(payload, cx, cy, truncate(payload.name, 20))}
    </g>
  );
}

function QueryDot({ cx = 0, cy = 0, payload }: ShapeProps) {
  return (
    <g>
      <circle
        cx={cx}
        cy={cy}
        r={9}
        fill="rgb(var(--accent))"
        stroke="rgb(var(--surface))"
        strokeWidth={2}
      />
      {payload && label(payload, cx, cy, "Your query")}
    </g>
  );
}

function PointTooltip({
  active,
  payload,
}: {
  active?: boolean;
  payload?: { payload: Datum }[];
}) {
  const point = payload?.[0]?.payload;
  if (!active || !point) return null;
  return (
    <div className="card px-3 py-2 text-sm">
      <p className="font-medium">{point.name}</p>
      {point.score !== undefined && (
        <p className="text-muted-ink">Score {formatScore(point.score)}</p>
      )}
    </div>
  );
}

/** The axis range, with room around the outermost points. */
function padded(values: number[]): [number, number] {
  const min = Math.min(...values);
  const max = Math.max(...values);
  const pad = (max - min) * 0.18 || 0.1;
  return [min - pad, max + pad];
}

export function VectorScatter({
  query,
  points,
}: {
  query: ExplainResponse["queryPoint"];
  points: ExplainResponse["points"];
}) {
  const xDomain = padded([query.x, ...points.map((p) => p.x)]);
  const yDomain = padded([query.y, ...points.map((p) => p.y)]);
  const anchorFor = (x: number): Datum["anchor"] => {
    const position = (x - xDomain[0]) / (xDomain[1] - xDomain[0]);
    return position < 0.25 ? "start" : position > 0.75 ? "end" : "middle";
  };
  const toDatum = (p: ExplainResponse["points"][number], i: number): Datum => ({
    x: p.x,
    y: p.y,
    name: p.name,
    score: p.score,
    anchor: anchorFor(p.x),
    // alternate from the top down, so vertical neighbours' labels part ways
    above: i % 2 === 0,
  });

  const top = points
    .filter((p) => p.inTopK)
    .sort((a, b) => b.y - a.y)
    .map(toDatum);
  const others = points.filter((p) => !p.inTopK).map(toDatum);
  const queryDatum: Datum = {
    ...query,
    name: "Your query",
    anchor: anchorFor(query.x),
    above: false,
  };

  return (
    <section>
      <h3 className="mb-2 text-xl">Where your query landed</h3>
      <div
        className="h-80 w-full"
        role="img"
        aria-label={`Map of ${points.length} products. Closest to your query: ${[
          ...top,
        ]
          .sort((a, b) => (b.score ?? 0) - (a.score ?? 0))
          .map((p) => p.name)
          .join(", ")}.`}
      >
        {/* the label above describes the map; its individual shapes are hidden */}
        <div aria-hidden className="h-full w-full">
          <ResponsiveContainer width="100%" height="100%">
            <ScatterChart margin={{ top: 16, right: 12, bottom: 16, left: 12 }}>
              <XAxis type="number" dataKey="x" domain={xDomain} hide />
              <YAxis type="number" dataKey="y" domain={yDomain} hide />
              {top.map((p) => (
                <ReferenceLine
                  key={p.name}
                  segment={[
                    { x: query.x, y: query.y },
                    { x: p.x, y: p.y },
                  ]}
                  stroke="rgb(var(--sage) / 0.55)"
                  strokeWidth={1}
                />
              ))}
              <Tooltip content={<PointTooltip />} cursor={false} />
              <Scatter data={others} shape={<OtherDot />} isAnimationActive={false} />
              <Scatter data={top} shape={<TopDot />} isAnimationActive={false} />
              <Scatter
                data={[queryDatum]}
                shape={<QueryDot />}
                isAnimationActive={false}
              />
            </ScatterChart>
          </ResponsiveContainer>
        </div>
      </div>
      <p className="text-sm text-muted-ink">
        2D projection of 768-dimension vectors (PCA). Closer usually means more
        similar; exact scores are below.
      </p>
    </section>
  );
}
