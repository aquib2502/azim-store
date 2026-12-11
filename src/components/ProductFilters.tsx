"use client";

import { categories } from "@/data/categories";
import { products } from "@/data/products";
import { countIn } from "@/lib/catalog";
import type { CategoryId } from "@/lib/legacy-types";

type Value = CategoryId | "all";

export default function ProductFilters({ value, onChange }: { value: Value; onChange: (v: Value) => void }) {
  const options = [
    { id: "all" as Value, label: "All products", count: products.length },
    ...categories.map((c) => ({ id: c.id as Value, label: c.short, count: countIn(c.id) })),
  ];
  return (
    <div role="group" aria-label="Filter by category" className="no-scrollbar -mx-5 flex gap-2 overflow-x-auto px-5 py-1 sm:mx-0 sm:flex-wrap sm:px-0">
      {options.map((o) => (
        <button
          key={o.id}
          type="button"
          aria-pressed={value === o.id}
          onClick={() => onChange(o.id)}
          className="min-h-11 shrink-0 rounded-[4px] border border-line px-4 text-[0.9375rem] font-medium transition-colors hover:border-ink aria-pressed:border-olive aria-pressed:bg-olive aria-pressed:text-white"
        >
          {o.label} <span className="ml-1 tabular-nums opacity-75">{o.count}</span>
        </button>
      ))}
    </div>
  );
}
