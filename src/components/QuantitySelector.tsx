"use client";

import { Minus, Plus } from "lucide-react";

interface Props {
  value: number;
  onChange: (n: number) => void;
  label: string;
  max?: number;
}

const step = "grid size-11 place-items-center hover:bg-wash disabled:opacity-30";

export default function QuantitySelector({ value, onChange, label, max = 99 }: Props) {
  return (
    <div role="group" aria-label={`Quantity of ${label}`} className="inline-flex items-center rounded-[4px] border border-line">
      <button type="button" className={step} aria-label="Decrease quantity" disabled={value <= 1} onClick={() => onChange(value - 1)}>
        <Minus className="size-4" />
      </button>
      <span aria-live="polite" className="w-8 text-center font-medium tabular-nums">{value}</span>
      <button type="button" className={step} aria-label="Increase quantity" disabled={value >= max} onClick={() => onChange(value + 1)}>
        <Plus className="size-4" />
      </button>
    </div>
  );
}
