import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { FALLBACK_SHOP } from "@/lib/shop";
import type { PublicProduct, PublicVariant } from "@/lib/types";
import { Providers } from "@/store/Providers";
import { colour, image, publicProduct, variant } from "@/test-fixtures";
import ProductDetails from "./ProductDetails";

const router = { refresh: vi.fn() };
vi.mock("next/navigation", () => ({ useRouter: () => router }));

const white = colour("white");
const black = colour("black");
const stock = (state: "sold_out" | "in_stock"): PublicVariant["stock"] => ({ state, remaining: null });

// White: M (in stock), L (only 2). Black: L (sold out), XL (in stock).
const thobe = publicProduct({
  stock: stock("in_stock"),
  images: [image(1, "white"), image(2, "black"), image(3)],
  variants: [
    variant("m-w", { size: "M", colour: white, pricePaise: 100000, salePricePaise: 80000, stock: stock("in_stock") }),
    variant("l-w", { size: "L", colour: white, pricePaise: 100000, stock: { state: "low", remaining: 2 } }),
    variant("l-b", { size: "L", colour: black, pricePaise: 120000, stock: stock("sold_out") }),
    variant("xl-b", { size: "XL", colour: black, pricePaise: 120000, stock: stock("in_stock") }),
  ],
  sizeGuide: { columns: ["Size", "Chest"], rows: [["M", "40"], ["L", "42"]] },
});

const writes: { path: string; quantity: number }[] = [];
beforeEach(() => {
  writes.length = 0;
  router.refresh.mockClear();
  vi.stubGlobal("fetch", async (request: Request) => {
    if (request.method === "GET") return Response.json({ lines: [] });
    const { quantity } = (await request.json()) as { quantity: number };
    const path = new URL(request.url).pathname;
    writes.push({ path, quantity });
    return Response.json({
      lines: [{ variantId: path.split("/").pop(), quantity, available: true, stock: stock("in_stock") }],
    });
  });
  HTMLDialogElement.prototype.showModal = function () { this.open = true; };
  HTMLDialogElement.prototype.close = function () { this.open = false; this.dispatchEvent(new Event("close")); };
});
afterEach(cleanup);

const show = (product: PublicProduct = thobe) =>
  render(
    <Providers shop={FALLBACK_SHOP} siteUrl="https://shop.example">
      <ProductDetails product={product} />
    </Providers>,
  );

const buyLink = () => screen.queryByRole<HTMLAnchorElement>("link", { name: "Buy on WhatsApp" });
const messageOf = (link: HTMLElement) => decodeURIComponent(link.getAttribute("href")!.split("?text=")[1]);

const sizes = () => within(screen.getByRole("group", { name: /^Size/ }));
const colours = () => within(screen.getByRole("group", { name: /^Colour/ }));
const button = (group: ReturnType<typeof sizes>, name: string) =>
  group.getByRole<HTMLButtonElement>("button", { name: new RegExp(`^${name}\\b`) });
const pick = (group: ReturnType<typeof sizes>, name: string) => fireEvent.click(button(group, name));
const addButton = () => screen.getByRole<HTMLButtonElement>("button", { name: /Add to cart|Sold out|Adding/ });
const quantity = () => screen.getByRole("group", { name: /^Quantity/ }).textContent;
const more = () => fireEvent.click(screen.getByRole("button", { name: "Increase quantity" }));
const pictures = () => [...document.querySelectorAll("img")].map((img) => decodeURIComponent(img.getAttribute("src")!).match(/m\d\.webp/)![0]);

describe("ProductDetails", () => {
  it("shows no selectors for a single plain variant", async () => {
    show(publicProduct());
    expect(screen.queryByRole("group", { name: /^(Size|Colour)/ })).toBeNull();
    expect(addButton().disabled).toBe(false);
    fireEvent.click(addButton());
    expect(await screen.findByText(/Added 1 to your cart/)).toBeTruthy();
    expect(writes).toEqual([{ path: "/api/v1/store/cart/lines/v1", quantity: 1 }]);
  });

  it("waits for a size and colour before it can add", () => {
    show();
    expect(addButton().disabled).toBe(true);
    expect(screen.getByText("Choose a size and colour to add to your cart or buy.")).toBeTruthy();
    pick(sizes(), "M");
    expect(screen.getByText("Choose a colour to add to your cart or buy.")).toBeTruthy();
    pick(colours(), "White");
    expect(addButton().disabled).toBe(false);
  });

  it("disables what is not made with the other choice, and never swaps a choice", () => {
    show();
    pick(colours(), "Black");
    expect(button(sizes(), "M").disabled).toBe(true);
    expect(button(sizes(), "L").disabled).toBe(false);
    pick(sizes(), "XL");
    expect(button(colours(), "White").disabled).toBe(true);
    expect(button(colours(), "Black").getAttribute("aria-pressed")).toBe("true");

    fireEvent.click(screen.getByRole("button", { name: "Clear choices" }));
    expect(button(sizes(), "M").disabled).toBe(false);
    expect(button(colours(), "White").disabled).toBe(false);
  });

  it("lets a chosen option be unchosen", () => {
    show();
    pick(sizes(), "M");
    expect(button(colours(), "Black").disabled).toBe(true);
    pick(sizes(), "M");
    expect(button(colours(), "Black").disabled).toBe(false);
  });

  it("shows a sold-out combination as sold out and will not add it", () => {
    show();
    pick(colours(), "Black");
    expect(button(sizes(), "L").textContent).toContain("sold out");
    pick(sizes(), "L");
    expect(screen.queryByRole("button", { name: /Add to cart/ })).toBeNull();
    expect(buyLink()).toBeNull();
    expect(screen.queryByRole("group", { name: /^Quantity/ })).toBeNull();
    expect(screen.queryByText(/^Only/)).toBeNull();
  });

  it("follows the choice with price, discount and stock", () => {
    show();
    expect(screen.getByText("From", { exact: false })).toBeTruthy();
    pick(sizes(), "M");
    pick(colours(), "White");
    expect(screen.getByText("₹800")).toBeTruthy();
    expect(screen.getByText("₹1,000").tagName).toBe("S");
    expect(screen.getByText("20% off")).toBeTruthy();
    expect(screen.queryByText(/^Only/)).toBeNull();
    pick(sizes(), "L");
    expect(screen.getByText("Only 2 left")).toBeTruthy();
  });

  it("starts at one and clamps the quantity to the chosen variant", () => {
    show();
    pick(colours(), "White");
    pick(sizes(), "M");
    expect(quantity()).toBe("1");
    more();
    more();
    more();
    expect(quantity()).toBe("4");
    pick(sizes(), "L");
    expect(quantity()).toBe("2");
    expect(screen.getByRole<HTMLButtonElement>("button", { name: "Increase quantity" }).disabled).toBe(true);
    pick(sizes(), "M");
    expect(quantity()).toBe("2");
  });

  it("adds the chosen variant to the server cart", async () => {
    show();
    pick(sizes(), "M");
    pick(colours(), "White");
    more();
    fireEvent.click(addButton());
    expect(await screen.findByText(/Added 2 to your cart/)).toBeTruthy();
    expect(writes).toEqual([{ path: "/api/v1/store/cart/lines/m-w", quantity: 2 }]);
  });

  it("says so and reloads the stock when the item has gone", async () => {
    vi.stubGlobal("fetch", async (request: Request) =>
      request.method === "GET" ? Response.json({ lines: [] }) : Response.json({}, { status: 404 }),
    );
    show(publicProduct());
    fireEvent.click(addButton());
    expect(await screen.findByText("This item is no longer available.")).toBeTruthy();
    expect(router.refresh).toHaveBeenCalled();
  });

  it("shows the pictures of the chosen colour", () => {
    show();
    expect(pictures()[0]).toBe("m1.webp");
    pick(colours(), "Black");
    expect(pictures()[0]).toBe("m2.webp");
    expect(pictures()).not.toContain("m1.webp");
    fireEvent.click(screen.getByRole("button", { name: "Show picture 2 of 2" }));
    expect(pictures()[0]).toBe("m3.webp");
  });

  it("opens the size guide", () => {
    show();
    expect(screen.queryByRole("table")).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "Size guide" }));
    const table = within(screen.getByRole("table"));
    expect(table.getAllByRole("columnheader").map((c) => c.textContent)).toEqual(["Size", "Chest"]);
    expect(table.getByRole("rowheader", { name: "L" })).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Close size guide" }));
    expect(screen.queryByRole("table")).toBeNull();
  });

  it("shows the description as plain text and keeps the WhatsApp enquiry", () => {
    show(publicProduct({ description: "<b>Soft</b> cotton" }));
    expect(screen.getByText("<b>Soft</b> cotton")).toBeTruthy();
    expect(screen.getByRole("link", { name: "Message Azim & Co. on WhatsApp" }).getAttribute("href")).toBe("https://wa.me/917021087387");
  });

  it("will not buy until size and colour are chosen", () => {
    show();
    expect(screen.getByRole<HTMLButtonElement>("button", { name: "Buy on WhatsApp" }).disabled).toBe(true);
    expect(buyLink()).toBeNull();
    pick(sizes(), "M");
    expect(buyLink()).toBeNull();
    pick(colours(), "White");
    expect(buyLink()).toBeTruthy();
  });

  it("buys the chosen variant and quantity through a real link, saving nothing", () => {
    show();
    pick(sizes(), "M");
    pick(colours(), "White");
    more();
    const link = buyLink()!;
    expect(link.getAttribute("href")).toMatch(/^https:\/\/wa\.me\/917021087387\?text=/);
    expect(link.getAttribute("target")).toBe("_blank");
    expect(link.getAttribute("rel")).toBe("noopener noreferrer");
    expect(messageOf(link)).toBe(
      "Assalamu alaikum, I would like to buy:\nCotton Thobe\nSize: M\nColour: White\nPrice: ₹800\nQuantity: 2\nTotal: ₹1,600\nhttps://shop.example/products/cotton-thobe",
    );
    expect(writes).toEqual([]);
  });

  it("asks on WhatsApp instead when sold out", () => {
    show();
    pick(colours(), "Black");
    pick(sizes(), "L");
    const ask = screen.getByRole("link", { name: "Ask on WhatsApp" });
    expect(ask.getAttribute("target")).toBe("_blank");
    expect(messageOf(ask)).toBe(
      "Assalamu alaikum, I would like to ask about:\nCotton Thobe\nSize: L\nColour: Black\nIt is shown as sold out. Will it be available again?\nhttps://shop.example/products/cotton-thobe",
    );
    expect(screen.queryByRole("button", { name: /Add to cart|Buy on WhatsApp/ })).toBeNull();
  });

  it("leaves a choice unmade when a refresh takes it away, however few remain", () => {
    const sized = (...names: string[]) => publicProduct({ variants: names.map((size) => variant(size, { size })) });
    const wrap = (product: PublicProduct) => (
      <Providers shop={FALLBACK_SHOP} siteUrl="https://shop.example">
        <ProductDetails product={product} />
      </Providers>
    );
    const view = render(wrap(sized("M", "L")));
    pick(sizes(), "L");
    view.rerender(wrap(sized("M")));
    expect(button(sizes(), "M").getAttribute("aria-pressed")).toBe("false");
    expect(buyLink()).toBeNull();
    expect(addButton().disabled).toBe(true);
    pick(sizes(), "M");
    expect(buyLink()).toBeTruthy();

    // The same for a value that was chosen for the shopper because it was the only one.
    cleanup();
    const second = render(wrap(sized("M")));
    expect(button(sizes(), "M").getAttribute("aria-pressed")).toBe("true");
    second.rerender(wrap(sized("L")));
    expect(button(sizes(), "L").getAttribute("aria-pressed")).toBe("false");
    expect(buyLink()).toBeNull();

    // And when the option disappears altogether, what is left still has to be picked.
    second.rerender(wrap(publicProduct()));
    expect(buyLink()).toBeNull();
    pick(sizes(), "Standard");
    expect(buyLink()).toBeTruthy();
  });

  it("reloads the stock when the cart already holds the maximum", async () => {
    vi.stubGlobal("fetch", async () =>
      Response.json({ lines: [{ variantId: "v1", quantity: 99, available: true, stock: stock("in_stock") }] }),
    );
    show(publicProduct());
    fireEvent.click(addButton());
    expect(await screen.findByText("Your cart already has 99, the most you can add.")).toBeTruthy();
    expect(router.refresh).toHaveBeenCalled();
  });

  it("adds once for a double click", async () => {
    show(publicProduct());
    fireEvent.click(addButton());
    fireEvent.click(addButton());
    expect(await screen.findByText("Added 1 to your cart.")).toBeTruthy();
    expect(writes).toHaveLength(1);
  });
});
