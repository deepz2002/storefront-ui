export function HybridToggle({
  checked,
  disabled,
  onChange,
}: {
  checked: boolean;
  /** True in keyword mode, where the setting has no effect. */
  disabled: boolean;
  onChange: (checked: boolean) => void;
}) {
  return (
    <div className="flex flex-wrap items-center gap-x-3">
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        aria-describedby="hybrid-help"
        disabled={disabled}
        onClick={() => onChange(!checked)}
        className="inline-flex min-h-11 items-center gap-3 rounded-full pr-2 font-medium disabled:cursor-not-allowed disabled:opacity-60"
      >
        <span
          aria-hidden
          className={`relative h-7 w-12 shrink-0 rounded-full transition duration-200 ${
            checked ? "bg-sage-ink" : "bg-muted"
          }`}
        >
          <span
            className={`absolute left-1 top-1 h-5 w-5 rounded-full bg-surface transition-transform duration-200 ${
              checked ? "translate-x-5" : ""
            }`}
          />
        </span>
        Hybrid search
      </button>
      <span id="hybrid-help" className="text-sm text-muted-ink">
        {disabled
          ? "Not available in keyword mode."
          : "Also weighs exact words in product names and tags."}
      </span>
    </div>
  );
}
