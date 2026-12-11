import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { FALLBACK_SHOP } from "@/lib/shop";
import type { CartLine } from "@/lib/types";
import { Providers } from "@/store/Providers";
import CartPage from "@/app/cart/page";
import Navbar from "./Navbar";

vi.mock("next/navigation", () => ({ useRouter: () => ({ push: vi.fn() }) }));

const line = (variantId: string, over: Partial<CartLine> = {}): CartLine => ({
  variantId,
  quantity: 2,
  productTitle: `Item ${variantId}`,
  slug: `item-${variantId}`,
  image: null,
  size: null,
  colourName: null,
  unitPricePaise: 9000,
  stock: { state: "untracked", remaining: null },
  available: true,
  ...over,
});

const SHOP = { ...FALLBACK_SHOP, whatsappNumber: "919000000000" };
const buy = (root: ReturnType<typeof within>) => root.queryByRole("link", { name: "Buy on WhatsApp" });
const waiting = (root: ReturnType<typeof within>) => root.findByRole("link", { name: "Buy on WhatsApp" });
const messageOf = (link: HTMLElement) => decodeURIComponent(link.getAttribute("href")!.split("?text=")[1]);

let lines: CartLine[];
let fail: boolean;
beforeEach(() => {
  fail = false;
  lines = [
    line("a", { size: "M", colourName: "White", stock: { state: "low", remaining: 2 } }),
    line("b", { unitPricePaise: null, quantity: 1 }),
    line("c", { available: false, unitPricePaise: 50000, stock: { state: "sold_out", remaining: null } }),
  ];
  vi.stubGlobal("fetch", async (request: Request) => {
    if (fail) return Response.json({}, { status: 500 });
    if (request.method === "PUT") {
      const id = new URL(request.url).pathname.split("/").pop();
      const { quantity } = (await request.json()) as { quantity: number };
      lines = quantity ? lines.map((l) => (l.variantId === id ? { ...l, quantity } : l)) : lines.filter((l) => l.variantId !== id);
    }
    return Response.json({ lines });
  });
  HTMLDialogElement.prototype.showModal = function () { this.open = true; };
  HTMLDialogElement.prototype.close = function () { this.open = false; this.dispatchEvent(new Event("close")); };
});
afterEach(cleanup);

async function openCart(count: number) {
  render(
    <Providers shop={SHOP} siteUrl="https://shop.example">
      <Navbar shop={SHOP} categories={[]} />
    </Providers>,
  );
  fireEvent.click(await screen.findByRole("button", { name: `Cart, ${count} items` }));
  return within(screen.getByRole("dialog", { name: "Your cart" }));
}

describe("cart drawer on the server cart", () => {
  it("counts and lists the server's lines, leaving unavailable ones out of the total", async () => {
    const drawer = await openCart(5);
    expect(drawer.getByRole("link", { name: "Item a" }).getAttribute("href")).toBe("/products/item-a");
    expect(drawer.getByText("Size M, White")).toBeTruthy();
    expect(drawer.getByText("Unavailable. Not counted in the total.")).toBeTruthy();
    expect(drawer.getByText("Total of priced items").nextSibling?.textContent).toBe("₹180");
    expect(drawer.getByText("Plus 1 item priced on request.")).toBeTruthy();
    // Only two are left, so no more can be asked for.
    const first = within(drawer.getByRole("group", { name: "Quantity of Item a" }));
    expect(first.getByRole<HTMLButtonElement>("button", { name: "Increase quantity" }).disabled).toBe(true);
    expect(drawer.queryByRole("group", { name: "Quantity of Item c" })).toBeNull();
  });

  it("changes and removes lines", async () => {
    const drawer = await openCart(5);
    fireEvent.click(within(drawer.getByRole("group", { name: "Quantity of Item a" })).getByRole("button", { name: "Decrease quantity" }));
    expect(await screen.findByRole("button", { name: "Cart, 4 items" })).toBeTruthy();
    fireEvent.click(drawer.getByRole("button", { name: "Remove Item c" }));
    expect(await screen.findByRole("button", { name: "Cart, 2 items" })).toBeTruthy();
  });

  it("says when a change did not save", async () => {
    const drawer = await openCart(5);
    fail = true;
    fireEvent.click(drawer.getByRole("button", { name: "Remove Item a" }));
    expect(await drawer.findByText("The cart was not updated. Try again.")).toBeTruthy();
    expect(drawer.getByRole("link", { name: "Item a" })).toBeTruthy();
  });

  it("offers a retry when the cart cannot be read", async () => {
    fail = true;
    const drawer = await openCart(0);
    const retry = await drawer.findByRole("button", { name: "Try again" });
    fail = false;
    fireEvent.click(retry);
    expect(await drawer.findByRole("link", { name: "Item a" })).toBeTruthy();
  });

  it("buys the available lines through a real link to the shop's saved number", async () => {
    const drawer = await openCart(5);
    const link = await waiting(drawer);
    expect(link.getAttribute("href")).toMatch(/^https:\/\/wa\.me\/919000000000\?text=/);
    expect(link.getAttribute("target")).toBe("_blank");
    expect(link.getAttribute("rel")).toBe("noopener noreferrer");
    expect(messageOf(link)).toBe(
      "Assalamu alaikum, I would like to buy:\n" +
        "1. Item a\nSize: M\nColour: White\nPrice: ₹90\nQuantity: 2\nhttps://shop.example/products/item-a\n\n" +
        "2. Item b\nPrice: on request\nQuantity: 1\nhttps://shop.example/products/item-b\n\n" +
        "Total of priced items: ₹180 (others on request)",
    );
    expect(drawer.getByRole("link", { name: "View cart" }).getAttribute("href")).toBe("/cart");
  });

  it("offers nothing to buy and no total when every line is unavailable", async () => {
    lines = [line("c", { available: false, unitPricePaise: null, stock: { state: "sold_out", remaining: null } })];
    const drawer = await openCart(2);
    expect(drawer.getByText("Nothing here can be bought right now.")).toBeTruthy();
    expect(drawer.queryByText("On request")).toBeNull();
    expect(drawer.queryByText(/^Total/)).toBeNull();
    expect(buy(drawer)).toBeNull();
    // It may have been taken off the site, so there is no link to a page that is not there.
    expect(drawer.queryByRole("link", { name: "Item c" })).toBeNull();
    expect(drawer.getByText("Item c")).toBeTruthy();
  });

  it("still links an unavailable line whose product page is known to exist", async () => {
    const drawer = await openCart(5);
    expect(drawer.getByRole("link", { name: "Item c" })).toBeTruthy();
  });

  it("forgets an old failure when reopened", async () => {
    const drawer = await openCart(5);
    fail = true;
    fireEvent.click(drawer.getByRole("button", { name: "Remove Item a" }));
    await drawer.findByText("The cart was not updated. Try again.");
    fail = false;
    fireEvent.click(drawer.getByRole("button", { name: "Close cart" }));
    fireEvent.click(screen.getByRole("button", { name: "Cart, 5 items" }));
    expect(screen.queryByText("The cart was not updated. Try again.")).toBeNull();
  });

  it("offers no link until the cart has been read again on opening", async () => {
    render(
      <Providers shop={SHOP} siteUrl="https://shop.example">
        <Navbar shop={SHOP} categories={[]} />
      </Providers>,
    );
    const open = await screen.findByRole("button", { name: "Cart, 5 items" });
    let answer = () => {};
    vi.stubGlobal("fetch", () => new Promise<Response>((resolve) => (answer = () => resolve(Response.json({ lines })))));
    fireEvent.click(open);
    const drawer = within(screen.getByRole("dialog", { name: "Your cart" }));
    expect(drawer.getByRole<HTMLButtonElement>("button", { name: "Checking your cart" }).disabled).toBe(true);
    expect(buy(drawer)).toBeNull();
    await new Promise((resolve) => setTimeout(resolve, 10));
    answer();
    expect(await waiting(drawer)).toBeTruthy();
  });

  it("says when what it shows could not be refreshed", async () => {
    render(
      <Providers shop={SHOP} siteUrl="https://shop.example">
        <Navbar shop={SHOP} categories={[]} />
      </Providers>,
    );
    const open = await screen.findByRole("button", { name: "Cart, 5 items" });
    fail = true;
    fireEvent.click(open);
    const drawer = within(screen.getByRole("dialog", { name: "Your cart" }));
    // Inside a status region, so a screen reader hears it.
    expect((await drawer.findByText(/could not be refreshed/)).closest('[role="status"]')).toBeTruthy();
    expect(buy(drawer)).toBeTruthy();
    fail = false;
    fireEvent.click(drawer.getByRole("button", { name: "Refresh" }));
    await vi.waitFor(() => expect(drawer.queryByText(/could not be refreshed/)).toBeNull());
  });
});

describe("cart page", () => {
  const show = async () => {
    render(
      <Providers shop={SHOP} siteUrl="https://shop.example">
        <CartPage />
      </Providers>,
    );
    return within(document.body);
  };

  it("shows the server cart and leaves what has gone out of the message and total", async () => {
    const page = await show();
    expect(page.getByRole("heading", { level: 1, name: "Your cart" })).toBeTruthy();
    const link = await waiting(page);
    expect(messageOf(link)).not.toContain("Item c");
    expect(page.getByText("Total of priced items").nextSibling?.textContent).toBe("₹180");
    expect(page.getByText("Unavailable. Not counted in the total.")).toBeTruthy();
  });

  it("reads the cart again when the shopper comes back to the tab", async () => {
    const page = await show();
    await waiting(page);
    const link = buy(page);
    lines = lines.map((l) => (l.variantId === "a" ? { ...l, available: false } : l));
    let answer: (() => void) | undefined;
    vi.stubGlobal("fetch", () => new Promise<Response>((resolve) => (answer = () => resolve(Response.json({ lines })))));
    fireEvent(window, new Event("focus"));
    // The link is not swapped away under a click that is bringing the window back.
    await vi.waitFor(() => expect(answer).toBeDefined());
    await new Promise((resolve) => setTimeout(resolve, 10));
    expect(buy(page)).toBe(link);
    answer!();
    await vi.waitFor(async () => expect(messageOf(await waiting(page))).not.toContain("Item a"));
  });

  it("offers a retry and WhatsApp when the cart cannot be read", async () => {
    fail = true;
    const page = await show();
    expect(await page.findByRole("button", { name: "Try again" })).toBeTruthy();
    expect(page.getByRole("link", { name: "Message us on WhatsApp" }).getAttribute("href")).toBe("https://wa.me/919000000000");
  });
});
