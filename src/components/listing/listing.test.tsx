import { act, cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { notFound, redirect } from "next/navigation";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { apiGet } from "@/lib/api";
import type { ProductQuery } from "@/lib/types";
import { startTransition } from "react";
import { category, product } from "@/test-fixtures";
import { ListingProvider } from "./ListingState";
import ProductListing from "./ProductListing";
import SearchBox from "./SearchBox";

const router = { push: vi.fn(), replace: vi.fn() };
vi.mock("next/navigation", () => ({
  useRouter: () => router,
  notFound: vi.fn(() => { throw new Error("not found"); }),
  redirect: vi.fn(() => { throw new Error("redirect"); }),
}));
vi.mock("@/lib/api", () => ({ apiGet: vi.fn() }));

const categories = [category(1, { slug: "books", name: "Islamic Books", shortName: "Books", productCount: 30 }), category(2, { slug: "caps", shortName: "Caps", productCount: 2 })];

function api(items = [product(1), product(2)], total = items.length) {
  vi.mocked(apiGet).mockImplementation(async (path: string) => {
    if (path === "/store/categories") return categories;
    if (path.startsWith("/store/colours")) return [{ id: "col-w", name: "White", hex: "#ffffff" }];
    if (path.startsWith("/store/sizes")) return ["M", "L"];
    return { items, total, page: 1, pageSize: 24 };
  });
}

const show = async (searchParams: Record<string, string> = {}, fixedCategory?: string) =>
  render(await ProductListing({ basePath: fixedCategory ? `/category/${fixedCategory}` : "/products", fixedCategory, searchParams }));

beforeEach(() => {
  vi.clearAllMocks();
  api();
});
afterEach(() => {
  cleanup();
  vi.useRealTimers();
});

describe("ProductListing", () => {
  it("asks for uncached products with a sanitised query", async () => {
    await show({ category: "books", sort: "nonsense", minPrice: "100", maxPrice: "-1", size: "" });
    expect(apiGet).toHaveBeenCalledWith("/store/products?category=books&minPrice=10000&pageSize=24", { revalidate: false });
    expect(apiGet).toHaveBeenCalledWith("/store/colours?category=books");
    expect(apiGet).toHaveBeenCalledWith("/store/sizes?category=books");
  });

  it("names the category and lists its products", async () => {
    await show({}, "books");
    expect(screen.getByRole("heading", { level: 1 }).textContent).toBe("Islamic Books");
    expect(screen.getByRole("link", { name: "Product 1" }).getAttribute("href")).toBe("/products/product-1");
    expect(screen.getByText("Showing 2 products")).toBeTruthy();
    expect(screen.queryByRole("navigation", { name: "Pages" })).toBeNull();
  });

  it("is not found for a category that does not exist", async () => {
    await expect(show({}, "sofas")).rejects.toThrow("not found");
    expect(notFound).toHaveBeenCalled();
  });

  it("links the other pages, keeping the filters", async () => {
    api([product(1)], 60);
    await show({ size: "M", page: "2" });
    const pages = within(screen.getByRole("navigation", { name: "Pages" }));
    expect(pages.getByRole("link", { name: "Previous page" }).getAttribute("href")).toBe("/products?size=M");
    expect(pages.getByRole("link", { name: "Next page" }).getAttribute("href")).toBe("/products?size=M&page=3");
    expect(screen.getByText("Showing 25 to 25 of 60 products")).toBeTruthy();
  });

  it("sends a page past the end to the last page", async () => {
    api([], 30);
    await expect(show({ page: "9" })).rejects.toThrow("redirect");
    expect(redirect).toHaveBeenCalledWith("/products?page=2");
  });

  it("offers to clear when nothing matches", async () => {
    api([], 0);
    await show({ q: "zzz", sort: "az" });
    expect(screen.getByRole("heading", { name: "No products match that search" })).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Clear search and filters" }));
    expect(router.push).toHaveBeenCalledWith("/products?sort=az", { scroll: false });
  });

  it("says so when a category is simply empty", async () => {
    api([], 0);
    await show({}, "caps");
    expect(screen.getByRole("heading", { name: "No products here yet" })).toBeTruthy();
  });

  it("starts again at page 1 when a filter changes, and keeps an earlier choice", async () => {
    api([product(1)], 60);
    await show({ page: "2" });
    fireEvent.click(screen.getByRole("button", { name: "M" }));
    expect(router.push).toHaveBeenLastCalledWith("/products?size=M", { scroll: false });
    fireEvent.click(screen.getByRole("button", { name: "White" }));
    expect(String(router.push.mock.lastCall?.[0])).toContain("colour=col-w");
  });

  it("takes a price in rupees", async () => {
    await show();
    fireEvent.change(screen.getByLabelText("Lowest price in rupees"), { target: { value: "100" } });
    fireEvent.change(screen.getByLabelText("Highest price in rupees"), { target: { value: "abc" } });
    fireEvent.click(screen.getByRole("button", { name: "Apply price" }));
    expect(router.push).not.toHaveBeenCalled();
    expect(screen.getByRole("alert").textContent).toContain("rupees");
    fireEvent.change(screen.getByLabelText("Highest price in rupees"), { target: { value: "1,500" } });
    fireEvent.click(screen.getByRole("button", { name: "Apply price" }));
    expect(router.push).toHaveBeenCalledWith("/products?minPrice=100&maxPrice=1500", { scroll: false });
  });

  it("removes one filter from its label", async () => {
    await show({ size: "M", availability: "in_stock" });
    fireEvent.click(screen.getByRole("button", { name: "Remove Size M" }));
    expect(router.push).toHaveBeenCalledWith("/products?availability=in_stock", { scroll: false });
  });

  it("moves between category pages, dropping size and colour", async () => {
    await show({ size: "M", sort: "za" }, "books");
    fireEvent.click(screen.getByRole("button", { name: /^Caps/ }));
    expect(router.push).toHaveBeenCalledWith("/category/caps?sort=za", { scroll: false });
  });
});

describe("a second change before a category switch has loaded", () => {
  // Like a real navigation, push stays pending until released, so the first choice is still ahead.
  let release = () => {};
  beforeEach(() => {
    const loading = new Promise<void>((resolve) => { release = resolve; });
    router.push.mockImplementation(() => startTransition(() => loading));
  });
  afterEach(async () => {
    await act(async () => release());
    router.push.mockReset();
  });

  const press = (name: string | RegExp, role = "button") => fireEvent.click(screen.getByRole(role, { name }));

  it("stays in the category just chosen", async () => {
    await show({}, "books");
    press(/^Caps/);
    press("In stock only", "checkbox");
    expect(router.push).toHaveBeenLastCalledWith("/category/caps?availability=in_stock", { scroll: false });
  });

  it("clears the filters of the category just chosen", async () => {
    await show({ availability: "in_stock" }, "books");
    press(/^Caps/);
    press("Clear all");
    expect(router.push).toHaveBeenLastCalledWith("/category/caps", { scroll: false });
  });

  it("stays on all products once that is chosen", async () => {
    await show({}, "books");
    press(/^All products/);
    press("In stock only", "checkbox");
    expect(router.push).toHaveBeenLastCalledWith("/products?availability=in_stock", { scroll: false });
  });
});

describe("filter sheet", () => {
  // jsdom has no modal dialogs.
  beforeEach(() => {
    HTMLDialogElement.prototype.showModal = function () { this.open = true; };
    HTMLDialogElement.prototype.close = function () { this.open = false; this.dispatchEvent(new Event("close")); };
  });

  const openSheet = () => {
    fireEvent.click(screen.getByRole("button", { name: /^Filters/ }));
    return within(screen.getByRole("dialog", { name: "Filters" }));
  };

  it("keeps a price typed but not applied when it closes", async () => {
    await show();
    const sheet = openSheet();
    const field = sheet.getByLabelText("Highest price in rupees");
    const done = sheet.getByRole("button", { name: "Show 2 products" });
    // A real click or Escape moves focus off the field first.
    act(() => field.focus());
    fireEvent.change(field, { target: { value: "500" } });
    act(() => done.focus());
    fireEvent.click(done);
    expect(router.push).toHaveBeenCalledWith("/products?maxPrice=500", { scroll: false });
  });

  it("leaves the page alone when a price field is only passed through", async () => {
    api([product(1)], 60);
    await show({ page: "2", minPrice: "100" });
    const sheet = openSheet();
    act(() => sheet.getByLabelText("Lowest price in rupees").focus());
    act(() => sheet.getByRole("button", { name: "Close filters" }).focus());
    expect(router.push).not.toHaveBeenCalled();
  });

  it("opens as a dialog and closes through it", async () => {
    await show({ size: "M" });
    fireEvent.click(screen.getByRole("button", { name: /^Filters/ }));
    expect(within(screen.getByRole("dialog", { name: "Filters" })).getByRole("button", { name: "M" }).getAttribute("aria-pressed")).toBe("true");
    fireEvent.click(screen.getByRole("button", { name: "Show 2 products" }));
    expect(screen.queryByRole("dialog")).toBeNull();
  });
});

describe("SearchBox", () => {
  const box = (query: ProductQuery) => (
    <ListingProvider basePath="/products" query={query}>
      <SearchBox />
    </ListingProvider>
  );
  const input = () => screen.getByRole<HTMLInputElement>("textbox", { name: "Search products" });
  const type = (value: string) => fireEvent.change(input(), { target: { value } });
  const wait = () => act(() => vi.advanceTimersByTime(500));

  beforeEach(() => vi.useFakeTimers());

  it("waits for a pause, adds one history entry and then replaces it", () => {
    render(box({}));
    type("na");
    type("nam");
    expect(router.push).not.toHaveBeenCalled();
    wait();
    expect(router.push).toHaveBeenCalledWith("/products?q=nam", { scroll: false });
    type("namaz");
    wait();
    expect(router.replace).toHaveBeenCalledWith("/products?q=namaz", { scroll: false });
    expect(router.push).toHaveBeenCalledTimes(1);
  });

  it("keeps what is typed when its own search comes back", () => {
    const view = render(box({}));
    type("dua ");
    wait();
    type("dua l");
    view.rerender(box({ q: "dua" }));
    expect(input().value).toBe("dua l");
  });

  it("follows the address when it changes from outside", () => {
    const view = render(box({ q: "namaz" }));
    type("namaz ca");
    view.rerender(box({ q: "attar" }));
    expect(input().value).toBe("attar");
    wait();
    expect(router.push).not.toHaveBeenCalled();
    view.rerender(box({}));
    expect(input().value).toBe("");
  });

  it("does not bring back a search that was cleared before it loaded", async () => {
    api([], 0);
    vi.useRealTimers();
    await show({ size: "M" });
    vi.useFakeTimers();
    const field = screen.getByRole<HTMLInputElement>("textbox", { name: "Search products" });
    fireEvent.change(field, { target: { value: "dua" } });
    fireEvent.click(screen.getByRole("button", { name: "Clear search and filters" }));
    expect(field.value).toBe("");
    wait();
    expect(router.push).not.toHaveBeenCalledWith("/products?q=dua&size=M", expect.anything());
  });

  it("searches at once on Enter", () => {
    render(box({}));
    type("topi");
    fireEvent.submit(input().closest("form")!);
    expect(router.push).toHaveBeenCalledWith("/products?q=topi", { scroll: false });
  });
});
