"use client";

import { Search, X } from "lucide-react";
import { MAX_SEARCH } from "@/lib/listing";

interface Props {
  value: string;
  onChange: (v: string) => void;
  autoFocus?: boolean;
}

export default function SearchBar({ value, onChange, autoFocus }: Props) {
  return (
    <label className="relative block min-w-0 flex-1">
      <span className="sr-only">Search products</span>
      <Search aria-hidden className="pointer-events-none absolute top-1/2 left-4 size-5 -translate-y-1/2 text-muted" />
      <input
        type="text"
        inputMode="search"
        enterKeyHint="search"
        value={value}
        maxLength={MAX_SEARCH}
        autoFocus={autoFocus}
        onChange={(e) => onChange(e.target.value)}
        placeholder="Search namaz, dua, topi, miswak"
        className="h-12 w-full rounded-[4px] border border-ink/25 bg-paper pr-11 pl-11 text-base placeholder:text-muted focus:border-olive"
      />
      {value && (
        <button type="button" aria-label="Clear search" onClick={() => onChange("")} className="absolute top-0.5 right-0.5 grid size-11 place-items-center">
          <X className="size-4" />
        </button>
      )}
    </label>
  );
}
