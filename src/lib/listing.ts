// The listing's URL is its only state. This turns a URL into a query the API accepts, and back.
// The API answers 400 to anything it does not know, so a value that is not usable is left out.
// In the query money is paise; in the URL it is rupees.

import type { ProductQuery, ProductSort } from "./types";

export const PAGE_SIZE = 24;

export const SORTS: { value: ProductSort; label: string }[] = [
  { value: "featured", label: "Featured" },
  { value: "az", label: "Name: A to Z" },
  { value: "za", label: "Name: Z to A" },
  { value: "price_asc", label: "Price: low to high" },
  { value: "price_desc", label: "Price: high to low" },
];

// The API's limits.
export const MAX_SEARCH = 200;
const MAX_SIZE = 50;
const MAX_ID = 100;
const MAX_PAGE = 1_000_000;
const MAX_PAISE = 2_147_483_647;

/** The search as the API will read it. */
export const searchTerm = (text: string) => text.replaceAll("\u0000", "").trim().slice(0, MAX_SEARCH).trim();

export type RawParams = Record<string, string | string[] | undefined> | URLSearchParams;

export function rupeesToPaise(value: string | undefined): number | undefined {
  if (!value || !/^\d{1,8}(\.\d{1,2})?$/.test(value)) return undefined;
  const paise = Math.round(Number(value) * 100);
  return paise <= MAX_PAISE ? paise : undefined;
}

export const paiseToRupees = (paise: number) => (paise % 100 === 0 ? String(paise / 100) : (paise / 100).toFixed(2));

/** Drops what is empty or a default, and puts a price range typed backwards the right way round. */
function tidy(query: ProductQuery): ProductQuery {
  const next = { ...query };
  if (next.sort === "featured") delete next.sort;
  if (next.page !== undefined && next.page <= 1) delete next.page;
  const { minPrice, maxPrice } = next;
  if (minPrice !== undefined && maxPrice !== undefined && minPrice > maxPrice) {
    next.minPrice = maxPrice;
    next.maxPrice = minPrice;
  }
  for (const key of Object.keys(next) as (keyof ProductQuery)[]) if (next[key] === undefined || next[key] === "") delete next[key];
  return next;
}

/**
 * `categories` are the slugs that exist: any other is ignored. `fixedCategory` is the category the
 * route itself names, which the query cannot change.
 */
export function parseListingParams(
  params: RawParams,
  { categories, fixedCategory }: { categories?: string[]; fixedCategory?: string } = {},
): ProductQuery {
  // A repeated parameter counts once: its first value.
  const read = (key: string) => {
    const value = params instanceof URLSearchParams ? params.get(key) : params[key];
    return (Array.isArray(value) ? value[0] : value)?.replaceAll("\u0000", "") || undefined;
  };
  const within = (key: string, max: number) => {
    const value = read(key);
    return value && value.length <= max ? value : undefined;
  };
  const category = within("category", MAX_ID);
  const page = read("page") ?? "";
  const sort = read("sort");

  return tidy({
    q: searchTerm(read("q") ?? ""),
    category: fixedCategory ?? (category && (!categories || categories.includes(category)) ? category : undefined),
    size: within("size", MAX_SIZE),
    colour: within("colour", MAX_ID),
    minPrice: rupeesToPaise(read("minPrice")),
    maxPrice: rupeesToPaise(read("maxPrice")),
    availability: read("availability") === "in_stock" ? "in_stock" : undefined,
    sort: SORTS.find((s) => s.value === sort)?.value,
    page: /^\d{1,7}$/.test(page) && Number(page) <= MAX_PAGE ? Number(page) : undefined,
  });
}

/** Any change goes back to page 1, unless the change is the page. */
export function changeListing(query: ProductQuery, patch: Partial<ProductQuery>): ProductQuery {
  return tidy({ ...query, page: undefined, ...patch });
}

// One order everywhere, so the same choices always make the same address.
const KEYS = ["q", "category", "size", "colour", "minPrice", "maxPrice", "availability", "sort", "page"] as const;

function search(query: ProductQuery, money: (paise: number) => string, skip?: keyof ProductQuery) {
  const params = new URLSearchParams();
  for (const key of KEYS) {
    const value = query[key];
    if (value === undefined || key === skip) continue;
    params.set(key, key === "minPrice" || key === "maxPrice" ? money(value as number) : String(value));
  }
  return params;
}

export function listingHref(basePath: string, query: ProductQuery, fixedCategory?: string): string {
  const qs = search(query, paiseToRupees, fixedCategory === undefined ? undefined : "category").toString();
  return qs ? `${basePath}?${qs}` : basePath;
}

export function listingApiPath(query: ProductQuery): string {
  const params = search(query, String);
  params.set("pageSize", String(PAGE_SIZE));
  return `/store/products?${params}`;
}

export const categoryPath = (slug: string) => `/category/${encodeURIComponent(slug)}`;

/**
 * The address search engines keep for a listing. A category lives at /category/<slug>. Pages of the
 * plain list are their own; a searched, filtered or re-sorted view counts as the list itself.
 */
export function canonicalPath({ category, page, ...narrowing }: ProductQuery): string {
  const base = category ? categoryPath(category) : "/products";
  delete narrowing.pageSize;
  return page && Object.keys(narrowing).length === 0 ? `${base}?page=${page}` : base;
}
