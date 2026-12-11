"use client";

import { SORTS } from "@/lib/listing";
import { useListing } from "./listing/ListingState";

export default function SortDropdown() {
  const { query, apply } = useListing();
  return (
    <label className="flex min-w-0 flex-1 items-center gap-2 text-[0.9375rem] sm:flex-none">
      <span className="shrink-0 text-muted max-sm:sr-only">Sort by</span>
      <select
        value={query.sort ?? "featured"}
        onChange={(e) => apply({ sort: SORTS.find((s) => s.value === e.target.value)?.value })}
        className="h-12 min-w-0 flex-1 rounded-[4px] border border-ink/25 bg-paper px-3 text-base font-medium"
      >
        {SORTS.map((s) => (
          <option key={s.value} value={s.value}>{s.label}</option>
        ))}
      </select>
    </label>
  );
}
