"use client";

import type { SortKey } from "@/lib/catalog";

export default function SortDropdown({ value, onChange }: { value: SortKey; onChange: (v: SortKey) => void }) {
  return (
    <label className="flex items-center gap-2 text-[0.9375rem]">
      <span className="shrink-0 text-muted">Sort by</span>
      <select value={value} onChange={(e) => onChange(e.target.value as SortKey)} className="h-12 flex-1 rounded-[4px] border border-ink/25 bg-paper px-3 font-medium">
        <option value="featured">Featured</option>
        <option value="az">Name: A to Z</option>
        <option value="za">Name: Z to A</option>
      </select>
    </label>
  );
}
