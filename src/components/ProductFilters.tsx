"use client";

import type { PublicCategory } from "@/lib/types";
import { useListing } from "./listing/ListingState";

export const chip =
  "min-h-11 rounded-[4px] border border-line px-4 text-[0.9375rem] font-medium transition-colors hover:border-ink aria-pressed:border-olive aria-pressed:bg-olive aria-pressed:text-white";

export default function ProductFilters({ categories }: { categories: PublicCategory[] }) {
  const { query, chooseCategory } = useListing();
  const options = [
    { slug: undefined, label: "All products", count: categories.reduce((sum, c) => sum + c.productCount, 0) },
    // An empty category is not worth a button, unless it is the one being looked at.
    ...categories
      .filter((c) => c.productCount > 0 || c.slug === query.category)
      .map((c) => ({ slug: c.slug, label: c.shortName, count: c.productCount })),
  ];
  return (
    <div role="group" aria-label="Filter by category" className="no-scrollbar -mx-5 flex gap-2 overflow-x-auto px-5 py-1 sm:mx-0 sm:flex-wrap sm:px-0">
      {options.map((o) => (
        <button
          key={o.slug ?? ""}
          type="button"
          aria-pressed={query.category === o.slug}
          onClick={() => chooseCategory(o.slug)}
          className={`${chip} shrink-0`}
        >
          {o.label} <span className="ml-1 tabular-nums opacity-75">{o.count}</span>
        </button>
      ))}
    </div>
  );
}
