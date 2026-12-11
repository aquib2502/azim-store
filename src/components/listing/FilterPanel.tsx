"use client";

import { useId, useState } from "react";
import { paiseToRupees, rupeesToPaise } from "@/lib/listing";
import type { Colour } from "@/lib/types";
import { chip } from "../ProductFilters";
import { useListing } from "./ListingState";

export type FilterOptions = { sizes: string[]; colours: Colour[] };

const asRupees = (paise: number | undefined) => (paise === undefined ? "" : paiseToRupees(paise));

function Group({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <fieldset className="min-w-0 border-t border-line py-5 first:border-t-0 first:pt-0">
      <legend className="float-left mb-3 w-full font-display text-xl">{title}</legend>
      <div className="clear-both">{children}</div>
    </fieldset>
  );
}

function PriceFilter() {
  const { query, apply } = useListing();
  const id = useId();
  const chosen = { min: asRupees(query.minPrice), max: asRupees(query.maxPrice) };
  const [form, setForm] = useState({ ...chosen, from: chosen, invalid: false });
  if (form.from.min !== chosen.min || form.from.max !== chosen.max) setForm({ ...chosen, from: chosen, invalid: false });

  function commit() {
    const [min, max] = [form.min, form.max].map((text) => text.replace(/[,\s₹]/g, ""));
    const minPrice = rupeesToPaise(min);
    const maxPrice = rupeesToPaise(max);
    const invalid = (min !== "" && minPrice === undefined) || (max !== "" && maxPrice === undefined);
    setForm({ ...form, invalid });
    // An unchanged price must not send the person back to page 1.
    if (!invalid && (minPrice !== query.minPrice || maxPrice !== query.maxPrice)) apply({ minPrice, maxPrice });
  }

  const field = (key: "min" | "max", label: string, placeholder: string) => (
    <label className="min-w-0 flex-1">
      <span className="sr-only">{label}</span>
      <input
        type="text"
        inputMode="decimal"
        value={form[key]}
        placeholder={placeholder}
        aria-invalid={form.invalid}
        aria-describedby={form.invalid ? id : undefined}
        onChange={(e) => setForm({ ...form, [key]: e.target.value })}
        className="h-11 w-full rounded-[4px] border border-ink/25 bg-paper px-3 text-base tabular-nums placeholder:text-muted focus:border-olive"
      />
    </label>
  );

  return (
    /* Leaving the fields applies them too, so a typed price is not lost when the sheet closes. */
    <form
      noValidate
      onSubmit={(e) => {
        e.preventDefault();
        commit();
      }}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) commit();
      }}
    >
      <div className="flex items-center gap-2">
        {field("min", "Lowest price in rupees", "Min ₹")}
        <span className="text-muted">to</span>
        {field("max", "Highest price in rupees", "Max ₹")}
      </div>
      {form.invalid && <p id={id} role="alert" className="mt-2 text-sm">Enter amounts in rupees, such as 250</p>}
      <button type="submit" className="btn btn-secondary mt-2 min-h-11 w-full">Apply price</button>
    </form>
  );
}

export default function FilterPanel({ sizes, colours }: FilterOptions) {
  const { query, apply } = useListing();
  // A size or colour in the address stays visible even when nothing has it, so it can be switched off.
  const allSizes = query.size && !sizes.includes(query.size) ? [...sizes, query.size] : sizes;
  return (
    <div className="wrap-anywhere">
      <Group title="Availability">
        <label className="flex min-h-11 items-center gap-3">
          <input
            type="checkbox"
            checked={query.availability === "in_stock"}
            onChange={(e) => apply({ availability: e.target.checked ? "in_stock" : undefined })}
            className="size-5 accent-olive"
          />
          In stock only
        </label>
      </Group>

      <Group title="Price">
        <PriceFilter />
      </Group>

      {allSizes.length > 0 && (
        <Group title="Size">
          <div className="flex flex-wrap gap-2">
            {allSizes.map((size) => (
              <button
                key={size}
                type="button"
                aria-pressed={query.size === size}
                onClick={() => apply({ size: query.size === size ? undefined : size })}
                className={`${chip} min-w-11`}
              >
                {size}
              </button>
            ))}
          </div>
        </Group>
      )}

      {colours.length > 0 && (
        <Group title="Colour">
          <div className="flex flex-wrap gap-2">
            {colours.map((colour) => (
              <button
                key={colour.id}
                type="button"
                aria-pressed={query.colour === colour.id}
                onClick={() => apply({ colour: query.colour === colour.id ? undefined : colour.id })}
                className={`${chip} inline-flex items-center gap-2 pl-3`}
              >
                <span aria-hidden className="size-5 shrink-0 rounded-full border border-ink/25 ring-1 ring-paper ring-inset" style={{ backgroundColor: colour.hex }} />
                {colour.name}
              </button>
            ))}
          </div>
        </Group>
      )}
    </div>
  );
}
