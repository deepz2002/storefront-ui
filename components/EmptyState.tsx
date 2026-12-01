import { Leaf } from "lucide-react";

export function EmptyState({
  title,
  children,
}: {
  title: string;
  children?: React.ReactNode;
}) {
  return (
    <section className="card flex flex-col items-center gap-4 px-6 py-12 text-center">
      <span className="rounded-full bg-accent-soft p-4 text-accent-ink">
        <Leaf aria-hidden className="h-7 w-7" />
      </span>
      <h2 className="w-full max-w-md text-2xl [overflow-wrap:anywhere]">{title}</h2>
      {children}
    </section>
  );
}
