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
      className="panel form"
      onSubmit={(event) => {
        event.preventDefault();
        onSubmit();
      }}
    >
      <label>
        Email
        <input
          className="input"
          type="email"
          required
          autoComplete="email"
          value={email}
          onChange={(event) => onEmailChange(event.target.value)}
        />
      </label>
      <p className="muted">
        You need this email to look the order up later. Prices are confirmed
        when you place the order.
      </p>
      {error && (
        <p className="state-bad" role="alert">
          {error}
        </p>
      )}
      <button
        type="submit"
        className="button button-primary"
        disabled={submitting}
      >
        {submitting ? "Placing order…" : "Place order"}
      </button>
    </form>
  );
}
