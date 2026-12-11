import { act, cleanup, render, screen, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { PublicSection } from "@/lib/types";
import { category, media, product } from "@/test-fixtures";
import HomeSections from "./HomeSections";
import SectionRenderer from "./SectionRenderer";

const section = <T extends PublicSection["type"]>(type: T, content: Extract<PublicSection, { type: T }>["content"], id: string = type) =>
  ({ id, order: 0, active: true, type, content }) as PublicSection;

const slide = (n: number) => ({ ...product(n), fit: "cover" as const, backdrop: null });

const hero = (products: ReturnType<typeof slide>[], id?: string) =>
  section(
    "hero",
    {
      headline: [{ text: "Books,", style: "strong" }, { text: "caps", style: "italic" }],
      text: "Hero words",
      primary: { label: "Shop all", href: "/products" },
      secondary: { label: "Call us", href: "tel:+910000000000" },
      rotateMs: 4000,
      products,
    },
    id,
  );

const tiles = (n: number) =>
  section("category_tiles", { heading: "Shop by category", text: "Pick one", categories: Array.from({ length: n }, (_, i) => category(i + 1)) });

const banner = (n: number, id?: string) =>
  section(
    "collection_banner",
    {
      sectionHeading: "More from the shop",
      heading: "Books",
      text: "Banner words",
      button: { label: "Browse books", href: "https://example.com/books" },
      media: Array.from({ length: n }, (_, i) => media(i + 1)),
    },
    id,
  );

const promo = section("promo_rows", {
  rows: [{ title: "Miswak", text: "Promo words", media: media(1), fit: "contain", link: { label: "Shop miswak", href: "/products?q=miswak" } }],
});

let reducedMotion = false;
beforeEach(() => {
  reducedMotion = false;
  vi.stubGlobal("matchMedia", () => ({ matches: reducedMotion }));
});
afterEach(() => {
  cleanup();
  vi.useRealTimers();
});

const link = (name: string | RegExp) => screen.getByRole("link", { name });
const current = () => screen.getAllByRole("button").findIndex((b) => b.getAttribute("aria-current") === "true");
const tick = (ms: number) => act(() => vi.advanceTimersByTime(ms));

describe("SectionRenderer", () => {
  it("renders the hero", () => {
    render(<SectionRenderer section={hero([slide(1), slide(2)])} />);
    expect(screen.getByRole("heading", { level: 1 }).textContent).toBe("Books,caps");
    expect(screen.getByText("Hero words")).toBeTruthy();
    expect(link("Shop all").getAttribute("href")).toBe("/products");
    expect(link("Call us").getAttribute("href")).toBe("tel:+910000000000");
    expect(screen.getByRole("button", { name: "Show Product 2" })).toBeTruthy();
    expect(link("Product 1").getAttribute("href")).toBe("/products/product-1");
  });

  it("renders the category tiles", () => {
    render(<SectionRenderer section={tiles(2)} />);
    expect(screen.getByRole("heading", { name: "Shop by category" })).toBeTruthy();
    expect(screen.getByText("Pick one")).toBeTruthy();
    expect(link(/Category 1/).getAttribute("href")).toBe("/products?category=category-1");
    expect(link(/Category 1/).textContent).toContain("Explore 1 product");
    expect(link(/Category 2/).textContent).toContain("Explore 2 products");
  });

  it("renders a product row", () => {
    render(<SectionRenderer section={section("product_row", { heading: "Featured", products: [product(1), product(2)] })} />);
    expect(screen.getByRole("heading", { name: "Featured" })).toBeTruthy();
    expect(screen.getAllByRole("article")).toHaveLength(2);
    expect(link("View all products").getAttribute("href")).toBe("/products");
  });

  it("renders a collection banner, opening outside links safely", () => {
    render(<SectionRenderer section={banner(2)} />);
    expect(screen.getByRole("heading", { name: "More from the shop" })).toBeTruthy();
    expect(screen.getByRole("heading", { name: "Books" })).toBeTruthy();
    expect(screen.getByText("Banner words")).toBeTruthy();
    expect(link("Browse books").getAttribute("rel")).toBe("noopener noreferrer");
    expect(link("Browse books").getAttribute("target")).toBe("_blank");
  });

  it("renders promo rows", () => {
    render(<SectionRenderer section={promo} />);
    expect(link(/Miswak/).getAttribute("href")).toBe("/products?q=miswak");
    expect(link(/Miswak/).getAttribute("rel")).toBeNull();
    expect(screen.getByText("Promo words")).toBeTruthy();
  });

  it("renders the recommendation teaser", () => {
    render(<SectionRenderer section={section("recommend_teaser", { heading: "Need help?", text: "Three questions" })} />);
    expect(screen.getByRole("heading", { name: "Need help?" })).toBeTruthy();
    expect(screen.getByText("Three questions")).toBeTruthy();
    expect(link("Gifts").getAttribute("href")).toBe("/recommend?need=gifts");
  });

  it("renders the feature points, repeats included", () => {
    const point = { icon: "gift" as const, title: "Same point", text: "Same words" };
    const error = vi.spyOn(console, "error");
    render(<SectionRenderer section={section("feature_points", { heading: "Why", points: [point, point] })} />);
    expect(screen.getByRole("heading", { name: "Why" })).toBeTruthy();
    expect(screen.getAllByRole("heading", { name: "Same point" })).toHaveLength(2);
    expect(error).not.toHaveBeenCalled();
  });

  it("renders nothing for a type it does not know", () => {
    const { container } = render(<SectionRenderer section={{ id: "x", order: 0, active: true, type: "video", content: {} } as unknown as PublicSection} />);
    expect(container.innerHTML).toBe("");
  });
});

describe("hero rotation", () => {
  beforeEach(() => vi.useFakeTimers());

  it("moves on after the owner's interval", () => {
    render(<SectionRenderer section={hero([slide(1), slide(2)])} />);
    expect(current()).toBe(0);
    tick(3999);
    expect(current()).toBe(0);
    tick(1);
    expect(current()).toBe(1);
  });

  it("does not rotate or offer a choice with one slide", () => {
    const timer = vi.spyOn(window, "setTimeout");
    render(<SectionRenderer section={hero([slide(1)])} />);
    expect(timer.mock.calls.filter(([, ms]) => ms === 4000)).toHaveLength(0);
    expect(screen.queryByRole("button")).toBeNull();
    expect(link("Product 1")).toBeTruthy();
  });

  it("stays still when motion is reduced", () => {
    reducedMotion = true;
    render(<SectionRenderer section={hero([slide(1), slide(2)])} />);
    tick(20000);
    expect(current()).toBe(0);
  });

  it("copes with the same product twice", () => {
    const error = vi.spyOn(console, "error");
    render(<SectionRenderer section={hero([slide(1), slide(1)])} />);
    expect(screen.getAllByRole("button", { name: "Show Product 1" })).toHaveLength(2);
    tick(4000);
    expect(current()).toBe(1);
    expect(error).not.toHaveBeenCalled();
  });
});

describe("HomeSections", () => {
  const wash = (container: HTMLElement) => [...container.querySelectorAll("section.bg-wash")];

  it("puts neighbouring banners and promo rows on one wash band", () => {
    const { container } = render(<HomeSections sections={[banner(1), promo]} />);
    expect(wash(container)).toHaveLength(1);
    expect(within(wash(container)[0] as HTMLElement).getByText("Promo words")).toBeTruthy();
  });

  it("starts a new band after another section", () => {
    const teaser = section("recommend_teaser", { heading: "Need help?", text: "" });
    const { container } = render(<HomeSections sections={[banner(1), teaser, promo]} />);
    expect(wash(container)).toHaveLength(2);
  });

  it("gives the #categories anchor to the first category section only", () => {
    const { container } = render(<HomeSections sections={[tiles(1), tiles(1)]} />);
    expect(container.querySelectorAll("#categories")).toHaveLength(1);
  });

  it("is never blank", () => {
    render(<HomeSections sections={[]} />);
    expect(link("Browse all products").getAttribute("href")).toBe("/products");
  });
});
