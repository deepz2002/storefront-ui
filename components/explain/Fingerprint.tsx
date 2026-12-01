function Strip({
  label,
  values,
  min,
  max,
}: {
  label: string;
  values: number[];
  min: number;
  max: number;
}) {
  return (
    <div>
      <p className="mb-1 text-sm">{label}</p>
      <div
        role="img"
        aria-label={`First ${values.length} numbers of the vector for ${label}`}
        className="flex h-8 w-full overflow-hidden rounded-lg"
      >
        {values.map((value, i) => {
          // 0% = lowest value shown (surface-2), 100% = highest (accent)
          const share = Math.round(((value - min) / (max - min || 1)) * 100);
          return (
            <span
              key={i}
              className="flex-1"
              style={{
                background: `color-mix(in srgb, rgb(var(--accent)) ${share}%, rgb(var(--surface-2)))`,
              }}
            />
          );
        })}
      </div>
    </div>
  );
}

export function Fingerprint({
  query,
  product,
  productName,
}: {
  query: number[];
  product: number[];
  productName: string;
}) {
  // one scale for both, so equal colours mean equal values
  const all = [...query, ...product];
  const scale = { min: Math.min(...all), max: Math.max(...all) };

  return (
    <section className="space-y-3">
      <h3 className="text-xl">Vector fingerprint</h3>
      <Strip label="Your query" values={query} {...scale} />
      <Strip label={productName} values={product} {...scale} />
      <p className="text-sm text-muted-ink">
        The first {query.length} numbers of each vector. Similar patterns go with
        a high score, but this is only a glimpse: the score uses all of them.
      </p>
    </section>
  );
}
