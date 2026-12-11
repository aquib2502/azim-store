import { describe, expect, it } from "vitest";
import { changeListing, listingApiPath, listingHref, PAGE_SIZE, parseListingParams, canonicalPath } from "./listing";

const parse = (qs: string, categories = ["books", "caps"]) => parseListingParams(new URLSearchParams(qs), { categories });
const roundTrip = (href: string) => parse(href.split("?")[1] ?? "");

describe("parseListingParams", () => {
  it("keeps old links working", () => {
    expect(parse("category=books")).toEqual({ category: "books" });
    expect(parse("q=namaz")).toEqual({ q: "namaz" });
    expect(parse("sort=az")).toEqual({ sort: "az" });
  });

  it("falls back to the default for an unknown sort or category", () => {
    expect(parse("sort=cheapest&category=sofas")).toEqual({});
    expect(parse("sort=featured")).toEqual({});
  });

  it("turns rupees into paise", () => {
    expect(parse("minPrice=100&maxPrice=249.50")).toEqual({ minPrice: 10000, maxPrice: 24950 });
    expect(parse("minPrice=0")).toEqual({ minPrice: 0 });
  });

  it.each(["-5", "abc", "1e3", "0x10", "", " ", "12.345", "99999999999", "Infinity"])("ignores the price %j", (value) => {
    expect(parse(`minPrice=${encodeURIComponent(value)}&maxPrice=${encodeURIComponent(value)}`)).toEqual({});
  });

  it("swaps a range typed backwards", () => {
    expect(parse("minPrice=500&maxPrice=100")).toEqual({ minPrice: 10000, maxPrice: 50000 });
  });

  it("drops empty and over-long values, which the API would refuse", () => {
    expect(parse(`q=&size=&colour=&page=&pageSize=&availability=&size=`)).toEqual({});
    expect(parse(`size=${"x".repeat(51)}&colour=${"y".repeat(101)}`)).toEqual({});
  });

  it("trims the search, removes NUL and cuts it at 200 characters", () => {
    expect(parse("q=%20%20dua%00%20%20").q).toBe("dua");
    expect(parse(`q=${"a".repeat(300)}`).q).toHaveLength(200);
  });

  it("takes the first of a repeated parameter", () => {
    expect(parseListingParams({ size: ["M", "L"], sort: ["za", "az"] })).toEqual({ size: "M", sort: "za" });
  });

  it("accepts only in_stock and a whole page above 1", () => {
    expect(parse("availability=in_stock&page=3")).toEqual({ availability: "in_stock", page: 3 });
    for (const page of ["1", "0", "-2", "1.5", "two", "1000001"]) expect(parse(`availability=sold&page=${page}`)).toEqual({});
  });

  it("uses the route's category over the query's", () => {
    expect(parseListingParams({ category: "caps" }, { fixedCategory: "books" })).toEqual({ category: "books" });
  });
});

describe("listing URLs", () => {
  const query = { q: "attar & oud #1", category: "books", size: "XL", colour: "c1", minPrice: 10050, maxPrice: 50000, availability: "in_stock", sort: "price_desc", page: 2 } as const;

  it("round-trips through the URL", () => {
    const href = listingHref("/products", query);
    expect(href).toContain("minPrice=100.50");
    expect(href).toContain("maxPrice=500&");
    expect(roundTrip(href)).toEqual(query);
  });

  it("is the bare path when nothing is chosen", () => {
    expect(listingHref("/products", {})).toBe("/products");
  });

  it("does not repeat a category the path already names", () => {
    expect(listingHref("/category/books", { category: "books", size: "M" }, "books")).toBe("/category/books?size=M");
  });

  it("goes back to page 1 when a filter changes", () => {
    expect(changeListing({ page: 3, sort: "az" }, { size: "M" })).toEqual({ sort: "az", size: "M" });
    expect(changeListing({ page: 3, size: "M" }, { size: undefined })).toEqual({});
    expect(changeListing({ page: 3 }, { sort: "featured" })).toEqual({});
  });

  it("asks the API for paise and a page of 24, with nothing empty", () => {
    expect(PAGE_SIZE).toBe(24);
    expect(listingApiPath({})).toBe("/store/products?pageSize=24");
    expect(listingApiPath({ q: "namaz", minPrice: 10000, page: 2 })).toBe("/store/products?q=namaz&minPrice=10000&page=2&pageSize=24");
  });
});

describe("canonicalPath", () => {
  it.each([
    ["", "/products"],
    ["category=books", "/category/books"],
    ["category=books&page=2", "/category/books?page=2"],
    ["page=3", "/products?page=3"],
    ["category=books&sort=az&page=2", "/category/books"],
    ["q=namaz", "/products"],
    ["category=books&size=M&colour=c1&minPrice=1&maxPrice=2&availability=in_stock", "/category/books"],
  ])("of %j is %s", (search, path) => {
    expect(canonicalPath(parseListingParams(new URLSearchParams(search)))).toBe(path);
  });
});
