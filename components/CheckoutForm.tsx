import { LoaderCircle } from "lucide-react";

export function CheckoutForm({
  email,
  submitting,
  error,
  onEmailChange,
  onSubmit,
}: {
  email: string;
  submitting: boolean;
  error?: string;
  onEmailChange: (value: string) => void;
  onSubmit: () => void;
}) {
  return (
    <form
      className="card flex flex-col gap-4 p-5"
      onSubmit={(event) => {
        event.preventDefault();
        onSubmit();
      }}
    >
      <h2 className="text-xl">Checkout</h2>
      <label className="flex flex-col gap-1 font-medium">
        Email
        <input
          className="input font-normal"
          type="email"
          required
          autoComplete="email"
          value={email}
          disabled={submitting}
          onChange={(event) => onEmailChange(event.target.value)}
        />
      </label>
      <p className="text-sm text-muted-ink">
        You need this email to find the order later. Prices are confirmed when you
        place the order.
      </p>
      {error && (
        <p role="alert" className="rounded-card bg-rose/10 p-3 text-rose-ink">
          {error}
        </p>
      )}
      <button type="submit" className="btn-primary" disabled={submitting}>
        {submitting && (
          <LoaderCircle aria-hidden className="h-5 w-5 animate-spin" />
        )}
        {submitting ? "Placing order…" : "Place order"}
      </button>
    </form>
  );
}
