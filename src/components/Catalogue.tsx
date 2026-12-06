"use client";

import { useSearchParams } from "next/navigation";
import { products } from "@/data/products";
import { isCategory, searchProducts, sortProducts, type SortKey } from "@/lib/catalog";
import ProductFilters from "./ProductFilters";
import ProductGrid from "./ProductGrid";
import SearchBar from "./SearchBar";
import SortDropdown from "./SortDropdown";

export default function Catalogue() {
  // The URL is the single source of truth, so filters survive back, refresh and sharing.
  const params = useSearchParams();
  const rawCategory = params.get("category");
  const category = isCategory(rawCategory) ? rawCategory : "all";
  const query = params.get("q") ?? "";
  const rawSort = params.get("sort");
  const sort: SortKey = rawSort === "az" || rawSort === "za" ? rawSort : "featured";

  function update(key: string, value: string) {
    const next = new URLSearchParams(params.toString());
    if (value) next.set(key, value);
    else next.delete(key);
    const qs = next.toString();
    window.history.replaceState(null, "", qs ? `/products?${qs}` : "/products");
  }

  const inCategory = category === "all" ? products : products.filter((p) => p.category === category);
  const visible = sortProducts(searchProducts(inCategory, query), sort);

  return (
    <>
      <div className="border-y border-line bg-paper py-4 lg:sticky lg:top-[72px] lg:z-20">
        <div className="wrap flex flex-col gap-3">
          <div className="flex flex-col gap-3 sm:flex-row">
            <SearchBar value={query} onChange={(v) => update("q", v)} />
            <SortDropdown value={sort} onChange={(v) => update("sort", v === "featured" ? "" : v)} />
          </div>
          <ProductFilters value={category} onChange={(v) => update("category", v === "all" ? "" : v)} />
        </div>
      </div>

      <div className="wrap py-8 pb-20">
        <p aria-live="polite" className="mb-6 text-muted">
          Showing {visible.length} {visible.length === 1 ? "product" : "products"}
          {query && <> for &ldquo;{query}&rdquo;</>}
        </p>
        {visible.length ? (
          <ProductGrid products={visible} />
        ) : (
          <div className="rounded-[4px] bg-wash px-6 py-16 text-center">
            <h2 className="text-2xl">No products match that search</h2>
            <p className="mt-2 text-muted">Try a shorter word such as dua, namaz or cap, or clear the filters.</p>
            <button type="button" className="btn btn-primary mt-6" onClick={() => window.history.replaceState(null, "", "/products")}>Clear search and filters</button>
          </div>
        )}
      </div>
    </>
  );
}
