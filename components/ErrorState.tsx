import { CircleAlert, RotateCw } from "lucide-react";

export function ErrorState({
  title,
  message,
  onRetry,
}: {
  title?: string;
  message: string;
  onRetry: () => void;
}) {
  return (
    <section
      role="alert"
      className="card flex flex-col items-start gap-3 border-rose/40 p-5"
    >
      <p className="flex items-start gap-2 text-rose-ink">
        <CircleAlert aria-hidden className="mt-1 h-5 w-5 shrink-0" />
        <span>
          {title && <strong className="block">{title}</strong>}
          {message}
        </span>
      </p>
      <button type="button" className="btn-secondary" onClick={onRetry}>
        <RotateCw aria-hidden className="h-4 w-4" />
        Retry
      </button>
    </section>
  );
}
