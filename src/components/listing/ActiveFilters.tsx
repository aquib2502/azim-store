"use client";

import { X } from "lucide-react";
import { formatPaise } from "@/lib/money";
import type { Colour, ProductQuery } from "@/lib/types";
import { useListing } from "./ListingState";

type Active = { label: string; remove: Partial<ProductQuery> };

function priceLabel({ minPrice, maxPrice }: ProductQuery) {
  if (minPrice === undefined) return `Up to ${formatPaise(maxPrice ?? 0)}`;
  if (maxPrice === undefined) return `From ${formatPaise(minPrice)}`;
  return `${formatPaise(minPrice)} to ${formatPaise(maxPrice)}`;
}

/** What is narrowing the list, each removable. On a phone the controls are out of sight in the sheet. */
export default function ActiveFilters({ colours }: { colours: Colour[] }) {
  const { query, apply, clear } = useListing();
  const active: Active[] = [];
  if (query.size) active.push({ label: `Size ${query.size}`, remove: { size: undefined } });
  if (query.colour) {
    const name = colours.find((c) => c.id === query.colour)?.name;
    active.push({ label: name ? `Colour ${name}` : "Selected colour", remove: { colour: undefined } });
  }
  if (query.minPrice !== undefined || query.maxPrice !== undefined) {
    active.push({ label: priceLabel(query), remove: { minPrice: undefined, maxPrice: undefined } });
  }
  if (query.availability) active.push({ label: "In stock only", remove: { availability: undefined } });
  if (!active.length) return null;

  return (
    <ul aria-label="Chosen filters" className="mb-5 flex flex-wrap items-center gap-2 wrap-anywhere">
      {active.map((a) => (
        <li key={a.label}>
          <button
            type="button"
            aria-label={`Remove ${a.label}`}
            onClick={() => apply(a.remove)}
            className="inline-flex min-h-11 items-center gap-2 rounded-[4px] bg-wash pr-3 pl-4 text-left text-[0.9375rem] transition-colors hover:bg-sand"
          >
            {a.label}
            <X aria-hidden className="size-4 shrink-0 text-muted" strokeWidth={1.5} />
          </button>
        </li>
      ))}
      <li>
        <button type="button" onClick={clear} className="text-link px-2 text-[0.9375rem]">Clear all</button>
      </li>
    </ul>
  );
}
