function Block({ className }: { className: string }) {
  return <div className={`animate-pulse rounded-card bg-surface-2 ${className}`} />;
}

/** Wraps skeletons so screen readers hear one loading message. */
function Loading({
  label,
  className,
  children,
}: {
  label: string;
  className: string;
  children: React.ReactNode;
}) {
  return (
    <div role="status" className={className}>
      <span className="sr-only">{label}</span>
      {children}
    </div>
  );
}

export function ProductGridSkeleton({ count = 8 }: { count?: number }) {
  return (
    <Loading
      label="Loading products"
      className="grid grid-cols-1 gap-4 min-[420px]:grid-cols-2 md:grid-cols-3 lg:grid-cols-4"
    >
      {Array.from({ length: count }, (_, i) => (
        <div key={i} className="card space-y-3 p-3">
          <Block className="aspect-[4/3] w-full" />
          <Block className="h-5 w-3/4" />
          <Block className="h-5 w-1/2" />
        </div>
      ))}
    </Loading>
  );
}

export function DetailSkeleton() {
  return (
    <Loading label="Loading product" className="grid gap-8 md:grid-cols-2">
      <Block className="aspect-square w-full" />
      <div className="space-y-4">
        <Block className="h-10 w-3/4" />
        <Block className="h-7 w-32" />
        <Block className="h-24 w-full" />
        <Block className="h-11 w-56" />
      </div>
    </Loading>
  );
}

export function ListSkeleton({ label }: { label: string }) {
  return (
    <Loading label={label} className="space-y-3">
      <Block className="h-12 w-2/3" />
      <Block className="h-20 w-full" />
      <Block className="h-20 w-full" />
    </Loading>
  );
}

export function ExplainSkeleton() {
  return (
    <Loading label="Loading the explanation" className="space-y-5">
      <Block className="h-14 w-full" />
      <Block className="h-72 w-full" />
      <Block className="h-40 w-full" />
    </Loading>
  );
}
