import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import ProductCard from "@/components/product/ProductCard";
import ProductFilters from "@/components/ProductFilters";
import SortDropdown from "@/components/SortDropdown";
import { apiGet } from "@/lib/api";
import { listingApiPath, listingHref, PAGE_SIZE, parseListingParams, type RawParams } from "@/lib/listing";
import type { Colour, Paged, ProductCard as Card, ProductQuery, PublicCategory } from "@/lib/types";
import ActiveFilters from "./ActiveFilters";
import FilterPanel from "./FilterPanel";
import FilterSheet from "./FilterSheet";
import { ClearButton, ListingProvider, Results } from "./ListingState";
import Pagination from "./Pagination";
import SearchBox from "./SearchBox";

type Props = { basePath: string; fixedCategory?: string; searchParams: RawParams };

const narrowed = (q: ProductQuery) =>
  [q.q, q.size, q.colour, q.minPrice, q.maxPrice, q.availability].some((v) => v !== undefined);

export default async function ProductListing({ basePath, fixedCategory, searchParams }: Props) {
  const categories = await apiGet<PublicCategory[]>("/store/categories");
  if (fixedCategory !== undefined && !categories.some((c) => c.slug === fixedCategory)) notFound();

  const query = parseListingParams(searchParams, { categories: categories.map((c) => c.slug), fixedCategory });
  const category = categories.find((c) => c.slug === query.category);
  const inCategory = category ? `?category=${encodeURIComponent(category.slug)}` : "";
  const [{ items, total }, colours, sizes] = await Promise.all([
    // Never cached: a cached answer could show stock from long ago.
    apiGet<Paged<Card>>(listingApiPath(query), { revalidate: false }),
    apiGet<Colour[]>(`/store/colours${inCategory}`),
    apiGet<string[]>(`/store/sizes${inCategory}`),
  ]);

  const intro = category ? category.description : "Islamic books, prayer caps, miswak, attar and bakhoor";
  const page = query.page ?? 1;
  const last = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const hrefFor = (n: number) => listingHref(basePath, { ...query, page: n > 1 ? n : undefined }, fixedCategory);
  if (items.length === 0 && total > 0 && page > last) redirect(hrefFor(last));

  const first = (page - 1) * PAGE_SIZE + 1;
  const range = last > 1 ? `${first} to ${first + items.length - 1} of ${total}` : String(total);

  return (
    <ListingProvider basePath={basePath} fixedCategory={fixedCategory} query={query}>
      <div className="wrap py-8 wrap-anywhere sm:py-12">
        <h1 className="text-4xl sm:text-5xl">{category ? category.name : "All products"}</h1>
        {intro && <p className="mt-3 max-w-2xl text-lg text-muted">{intro}</p>}
      </div>

      <div className="border-y border-line bg-paper py-4 lg:sticky lg:top-[72px] lg:z-20">
        <div className="wrap flex flex-col gap-3">
          <div className="flex flex-col gap-3 sm:flex-row">
            <SearchBox />
            <div className="flex gap-3">
              <SortDropdown />
              <FilterSheet sizes={sizes} colours={colours} total={total} />
            </div>
          </div>
          <ProductFilters categories={categories} />
        </div>
      </div>

      <div className="wrap py-8 pb-20 lg:grid lg:grid-cols-[14rem_minmax(0,1fr)] lg:items-start lg:gap-10">
        <aside aria-label="Filters" className="hidden lg:block">
          <FilterPanel sizes={sizes} colours={colours} />
        </aside>

        <section aria-labelledby="results">
          <h2 id="results" className="sr-only">Products</h2>
          <ActiveFilters colours={colours} />
          <p aria-live="polite" className="mb-6 text-muted wrap-anywhere">
            {`Showing ${range} ${total === 1 ? "product" : "products"}`}
            {query.q && <> for &ldquo;{query.q}&rdquo;</>}
          </p>
          <Results>
            {items.length > 0 ? (
              <ul className="grid grid-cols-2 gap-x-3 gap-y-10 sm:gap-x-6 md:grid-cols-3">
                {items.map((item) => (
                  <li key={item.id}><ProductCard product={item} /></li>
                ))}
              </ul>
            ) : (
              <div className="rounded-[4px] bg-wash px-6 py-16 text-center">
                {narrowed(query) ? (
                  <>
                    <h2 className="text-2xl">No products match that search</h2>
                    <p className="mt-2 text-muted">Try a shorter word such as dua, namaz or cap, or clear the filters.</p>
                    <ClearButton className="btn btn-primary mt-6">Clear search and filters</ClearButton>
                  </>
                ) : (
                  <>
                    <h2 className="text-2xl">No products here yet</h2>
                    <Link href="/products" className="btn btn-primary mt-6">Browse all products</Link>
                  </>
                )}
              </div>
            )}
          </Results>
          <Pagination page={page} last={last} hrefFor={hrefFor} />
        </section>
      </div>
    </ListingProvider>
  );
}
