import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { FALLBACK_SHOP } from "@/lib/shop";
import type { CartLine } from "@/lib/types";
import { Providers } from "@/store/Providers";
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
    <Providers shop={FALLBACK_SHOP}>
      <Navbar shop={FALLBACK_SHOP} categories={[]} />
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
});
