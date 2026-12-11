import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { product } from "@/test-fixtures";
import ProductCard from "./ProductCard";

afterEach(cleanup);

const text = () => screen.getByRole("article").textContent;

describe("ProductCard", () => {
  it("links to the product with its category, title, picture and price", () => {
    render(<ProductCard product={product(1)} note="Chosen for you" />);
    expect(screen.getByRole("link", { name: "Product 1" }).getAttribute("href")).toBe("/products/product-1");
    expect(screen.getByRole("img", { name: "Product 1" })).toBeTruthy();
    expect(text()).toContain("Books");
    expect(text()).toContain("Chosen for you");
    expect(text()).toContain("₹90");
    expect(text()).not.toContain("off");
  });

  it("shows the sale price, the struck regular price and the percent off", () => {
    const { container } = render(<ProductCard product={product(1, { salePricePaise: 7200 })} />);
    expect(container.querySelector("s")?.textContent).toBe("₹90");
    expect(text()).toContain("Sale price ₹72");
    expect(text()).toContain("20% off");
  });

  it("says 'From' when the variants differ in price", () => {
    render(<ProductCard product={product(1, { hasPriceRange: true })} />);
    expect(text()).toContain("From ₹90");
  });

  it("says 'Price on request' without a price", () => {
    render(<ProductCard product={product(1, { pricePaise: null })} />);
    expect(text()).toContain("Price on request");
  });

  it.each([
    [{ state: "low", remaining: 3 }, "Only 3 left"],
    [{ state: "sold_out", remaining: null }, "Sold out"],
  ] as const)("shows the stock message for %o", (stock, message) => {
    render(<ProductCard product={product(1, { stock })} />);
    expect(screen.getByText(message)).toBeTruthy();
  });

  it.each(["untracked", "in_stock"] as const)("has no stock message when %s", (state) => {
    render(<ProductCard product={product(1, { stock: { state, remaining: null } })} />);
    expect(text()).not.toMatch(/left|sold out|stock/i);
  });

  it("stands without a picture", () => {
    render(<ProductCard product={product(1, { image: null })} />);
    expect(screen.queryByRole("img")).toBeNull();
    expect(screen.getByRole("link", { name: "Product 1" })).toBeTruthy();
  });
});
