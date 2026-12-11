import { beforeEach, describe, expect, it, vi } from "vitest";
import type { CartLine } from "@/lib/types";
import { addToCart } from "./add-to-cart";
import { makeStore } from "./index";

const line = (quantity: number, over: Partial<CartLine> = {}): CartLine => ({
  variantId: "a",
  quantity,
  productTitle: "A",
  slug: "a",
  image: null,
  size: null,
  colourName: null,
  unitPricePaise: 9000,
  stock: { state: "untracked", remaining: null },
  available: true,
  ...over,
});

/** A cart server: `holds` is what it has, `reply` may change what a write leaves behind. */
let holds: CartLine[];
let writes: number[];
let reply: (quantity: number) => CartLine[] | number;

beforeEach(() => {
  holds = [];
  writes = [];
  reply = (quantity) => [line(quantity)];
  vi.stubGlobal("fetch", async (request: Request) => {
    if (request.method === "GET") return Response.json({ lines: holds });
    const { quantity } = (await request.json()) as { quantity: number };
    writes.push(quantity);
    const answer = reply(quantity);
    if (typeof answer === "number") return Response.json({ error: { code: "NOT_FOUND" } }, { status: answer });
    holds = answer;
    return Response.json({ lines: holds });
  });
});

const add = (quantity: number, max = 99) => addToCart(makeStore().dispatch, { variantId: "a", quantity, max });

describe("addToCart", () => {
  it("sets the line to what is there plus what was chosen", async () => {
    holds = [line(2)];
    await expect(add(3)).resolves.toEqual({ added: 3, total: 5, available: true });
    expect(writes).toEqual([5]);
  });

  it("never asks for more than the maximum", async () => {
    holds = [line(2)];
    await expect(add(5, 3)).resolves.toMatchObject({ added: 1, total: 3 });
    expect(writes).toEqual([3]);
  });

  it("writes nothing when the cart already holds the maximum", async () => {
    holds = [line(3)];
    await expect(add(1, 3)).resolves.toEqual({ added: 0, total: 3, available: true });
    expect(writes).toEqual([]);
  });

  it("reports what the server kept", async () => {
    reply = () => [line(2, { stock: { state: "low", remaining: 2 } })];
    await expect(add(4)).resolves.toMatchObject({ added: 2, total: 2 });
  });

  it("says when the item has sold out meanwhile", async () => {
    reply = (quantity) => [line(quantity, { available: false, stock: { state: "sold_out", remaining: null } })];
    await expect(add(1)).resolves.toMatchObject({ available: false });
  });

  it("adds twice when asked twice at once", async () => {
    holds = [line(1)];
    const { dispatch } = makeStore();
    const request = { variantId: "a", quantity: 2, max: 99 };
    const results = await Promise.all([addToCart(dispatch, request), addToCart(dispatch, request)]);
    expect(writes).toEqual([3, 5]);
    expect(results.map((r) => r.total)).toEqual([3, 5]);
  });

  it("passes a failed write on", async () => {
    reply = () => 404;
    await expect(add(1)).rejects.toMatchObject({ status: 404 });
  });
});
