"use client";

import { SlidersHorizontal, X } from "lucide-react";
import { useEffect, useId, useRef, useState } from "react";
import FilterPanel, { type FilterOptions } from "./FilterPanel";
import { useListing } from "./ListingState";

/** The filters on a screen too narrow for a column of them. Each choice applies at once. */
export default function FilterSheet({ total, ...options }: FilterOptions & { total: number }) {
  const { query, pending, clear } = useListing();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDialogElement>(null);
  const title = useId();
  const count = [query.size, query.colour, query.minPrice ?? query.maxPrice, query.availability].filter((v) => v !== undefined).length;
  // Closing the dialog itself (not just removing it) hands focus back to the button that opened it.
  const close = () => ref.current?.close();

  useEffect(() => {
    if (open && !ref.current?.open) ref.current?.showModal();
  }, [open]);

  return (
    <>
      <button type="button" className="btn btn-secondary shrink-0 px-4 lg:hidden" aria-haspopup="dialog" onClick={() => setOpen(true)}>
        <SlidersHorizontal aria-hidden className="size-4" strokeWidth={1.5} />
        Filters
        {count > 0 && <span className="tabular-nums">({count})</span>}
      </button>

      {open && (
        <dialog ref={ref} className="drawer bg-paper text-ink" aria-labelledby={title} onClose={() => setOpen(false)} onClick={(e) => e.target === ref.current && close()}>
          <div className="flex h-full flex-col">
            <div className="flex items-center justify-between border-b border-line px-5 py-3">
              <h2 id={title} className="text-2xl">Filters</h2>
              <button type="button" onClick={close} aria-label="Close filters" className="grid size-11 place-items-center rounded-[4px] hover:bg-wash">
                <X className="size-5" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto overscroll-contain px-5 py-5">
              <FilterPanel {...options} />
            </div>
            <div className="flex gap-2 border-t border-line px-5 py-4">
              <button type="button" className="btn btn-secondary px-4" disabled={count === 0 && !query.q} onClick={clear}>Clear all</button>
              <button type="button" className="btn btn-primary flex-1" aria-live="polite" onClick={close}>
                {pending ? "Updating" : `Show ${total} ${total === 1 ? "product" : "products"}`}
              </button>
            </div>
          </div>
        </dialog>
      )}
    </>
  );
}
