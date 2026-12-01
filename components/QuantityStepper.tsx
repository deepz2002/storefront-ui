"use client";

import { Minus, Plus } from "lucide-react";
import { useEffect, useState } from "react";

import { MAX_QUANTITY } from "@/lib/cart";

const BUTTON =
  "inline-flex h-11 w-11 items-center justify-center rounded-full transition duration-150 enabled:hover:bg-line disabled:opacity-40";

export function QuantityStepper({
  value,
  onChange,
  label,
  disabled = false,
}: {
  value: number;
  onChange: (value: number) => void;
  label: string;
  disabled?: boolean;
}) {
  // the text can be temporarily empty while someone types
  const [text, setText] = useState(String(value));
  useEffect(() => setText(String(value)), [value]);

  return (
    <div className="inline-flex items-center rounded-full border border-line bg-surface-2">
      <button
        type="button"
        className={BUTTON}
        aria-label={`Decrease ${label}`}
        disabled={disabled || value <= 1}
        onClick={() => onChange(value - 1)}
      >
        <Minus aria-hidden className="h-4 w-4" />
      </button>
      <input
        className="h-11 w-12 bg-transparent text-center tabular-nums [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none"
        type="number"
        inputMode="numeric"
        min={1}
        max={MAX_QUANTITY}
        aria-label={label}
        disabled={disabled}
        value={text}
        onChange={(event) => {
          setText(event.target.value);
          const next = Number(event.target.value);
          if (Number.isInteger(next) && next >= 1 && next <= MAX_QUANTITY) {
            onChange(next);
          }
        }}
        onBlur={() => setText(String(value))}
      />
      <button
        type="button"
        className={BUTTON}
        aria-label={`Increase ${label}`}
        disabled={disabled || value >= MAX_QUANTITY}
        onClick={() => onChange(value + 1)}
      >
        <Plus aria-hidden className="h-4 w-4" />
      </button>
    </div>
  );
}
