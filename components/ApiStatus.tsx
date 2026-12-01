import type { Schemas } from "@/lib/api";

type DatabaseStatus = Schemas["HealthResponse"]["database"];

export type ApiStatusState =
  | { kind: "loading" }
  | { kind: "error"; message: string }
  | { kind: "ready"; database: DatabaseStatus };

const DATABASE_TEXT: Record<DatabaseStatus, { text: string; tone: string }> = {
  ok: { text: "Database connected", tone: "state-ok" },
  unavailable: { text: "Database unavailable", tone: "state-bad" },
  not_configured: { text: "Database not configured yet", tone: "state-warn" },
};

export function ApiStatus({
  state,
  onRetry,
}: {
  state: ApiStatusState;
  onRetry: () => void;
}) {
  return (
    <section className="panel" aria-live="polite">
      {state.kind === "loading" && <p className="muted">Checking the API…</p>}

      {state.kind === "error" && (
        <p className="state-bad" role="alert">
          {state.message}
        </p>
      )}

      {state.kind === "ready" && (
        <>
          <p className="state-ok">API connected</p>
          <p className={DATABASE_TEXT[state.database].tone}>
            {DATABASE_TEXT[state.database].text}
          </p>
        </>
      )}

      {state.kind !== "loading" && (
        <button type="button" className="button" onClick={onRetry}>
          Check again
        </button>
      )}
    </section>
  );
}
