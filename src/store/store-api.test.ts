import { beforeEach, describe, expect, it, vi } from "vitest";
import type { Cart, CartLine } from "@/lib/types";
import { makeStore, type AppStore } from "./index";
import { storeApi } from "./store-api";

const line = (variantId: string, quantity: number): CartLine => ({
  variantId,
  quantity,
  productTitle: variantId,
  slug: variantId,
  image: null,
  size: null,
  colourName: null,
  unitPricePaise: 9000,
  stock: { state: "untracked", remaining: null },
  available: true,
});
const cart = (...lines: CartLine[]): Cart => ({ lines });

/** Every request waits until the test answers it. */
type Pending = { request: Request; reply: (body: unknown, status?: number) => void };
let requests: Pending[];

beforeEach(() => {
  requests = [];
  vi.stubGlobal("fetch", (request: Request) =>
    new Promise<Response>((resolve) => {
      requests.push({ request, reply: (body, status = 200) => resolve(Response.json(body, { status })) });
    }),
  );
});

const nth = (n: number) => vi.waitFor(() => (expect(requests.length).toBeGreaterThan(n), requests[n]));
const shown = (store: AppStore) =>
  storeApi.endpoints.getCart.select()(store.getState()).data?.lines.map((l) => `${l.variantId}:${l.quantity}`);

async function storeWithCart(initial: Cart) {
  const store = makeStore();
  const read = store.dispatch(storeApi.endpoints.getCart.initiate());
  (await nth(0)).reply(initial);
  await read;
  return store;
}

const write = (store: AppStore, variantId: string, quantity: number) =>
  store.dispatch(storeApi.endpoints.setCartLine.initiate({ variantId, quantity }));

describe("setCartLine", () => {
  it("shows the new quantity at once and keeps the server's answer", async () => {
    const store = await storeWithCart(cart(line("a", 1)));
    const done = write(store, "a", 5);
    expect(shown(store)).toEqual(["a:5"]);

    const { request, reply } = await nth(1);
    expect(request.method).toBe("PUT");
    expect(new URL(request.url).pathname).toBe("/api/v1/store/cart/lines/a");
    await expect(request.clone().json()).resolves.toEqual({ quantity: 5 });
    reply(cart(line("a", 3))); // the server caps it
    await done;
    expect(shown(store)).toEqual(["a:3"]);
  });

  it("removes a line at once", async () => {
    const store = await storeWithCart(cart(line("a", 1), line("b", 2)));
    write(store, "a", 0);
    expect(shown(store)).toEqual(["b:2"]);
  });

  it("restores the previous cart when the write fails", async () => {
    const store = await storeWithCart(cart(line("a", 1)));
    const done = write(store, "a", 4);
    expect(shown(store)).toEqual(["a:4"]);
    (await nth(1)).reply({ error: { code: "INTERNAL", message: "Something went wrong" } }, 500);
    await expect(done.unwrap()).rejects.toMatchObject({ status: 500 });
    expect(shown(store)).toEqual(["a:1"]);
  });

  it("sends writes one at a time and keeps later changes on screen", async () => {
    const store = await storeWithCart(cart(line("a", 1), line("b", 1)));
    const first = write(store, "a", 2);
    const second = write(store, "b", 3);
    const one = await nth(1);
    await new Promise((resolve) => setTimeout(resolve, 20));
    expect(requests).toHaveLength(2); // the read and the first write only

    one.reply(cart(line("a", 2), line("b", 1)));
    await first;
    expect(shown(store)).toEqual(["a:2", "b:3"]);

    (await nth(2)).reply(cart(line("a", 2), line("b", 3)));
    await second;
    expect(shown(store)).toEqual(["a:2", "b:3"]);
  });

  it("undoes only the write that failed", async () => {
    const store = await storeWithCart(cart(line("a", 1), line("b", 1)));
    const first = write(store, "a", 2);
    const second = write(store, "b", 3);
    (await nth(1)).reply({ error: { code: "NOT_FOUND", message: "Item not found" } }, 404);
    await first;
    expect(shown(store)).toEqual(["a:1", "b:3"]);
    // The failed write also asks for the cart again, once no write is waiting.
    (await nth(2)).reply(cart(line("a", 1), line("b", 3)));
    await second;
    (await nth(3)).reply(cart(line("a", 1), line("b", 3)));
    await vi.waitFor(() => expect(shown(store)).toEqual(["a:1", "b:3"]));
  });

  it("shows a line removed and added again at once, even after the removal is confirmed", async () => {
    const store = await storeWithCart(cart(line("a", 1), line("b", 1)));
    const removal = write(store, "a", 0);
    const again = write(store, "a", 2);
    expect(shown(store)).toEqual(["a:2", "b:1"]);

    (await nth(1)).reply(cart(line("b", 1)));
    await removal;
    // A line added again goes to the end, as the server will have it.
    expect(shown(store)).toEqual(["b:1", "a:2"]);

    (await nth(2)).reply(cart(line("b", 1), line("a", 2)));
    await again;
    expect(shown(store)).toEqual(["b:1", "a:2"]);
  });

  it("adds a new item once the server has described it, even before the cart was read", async () => {
    const store = makeStore();
    const done = write(store, "n", 1);
    (await nth(0)).reply(cart(line("n", 1)));
    await done;
    await vi.waitFor(() => expect(shown(store)).toEqual(["n:1"]));
  });
});

describe("catalogue reads", () => {
  it("asks for products with only the filters that are set", async () => {
    const store = makeStore();
    store.dispatch(
      storeApi.endpoints.getProducts.initiate({ q: "a&b", category: "", page: 2, minPrice: 0, size: undefined }),
    );
    const url = new URL((await nth(0)).request.url);
    expect(url.pathname).toBe("/api/v1/store/products");
    expect(Object.fromEntries(url.searchParams)).toEqual({ q: "a&b", page: "2", minPrice: "0" });
  });

  it("asks for the recommendation pool", async () => {
    const store = makeStore();
    store.dispatch(storeApi.endpoints.getRecommendationPool.initiate());
    expect(new URL((await nth(0)).request.url).pathname).toBe("/api/v1/store/recommendation-pool");
  });
});
