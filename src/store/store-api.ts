import { createApi, fetchBaseQuery, type FetchBaseQueryError } from "@reduxjs/toolkit/query/react";
import type { ThunkDispatch, UnknownAction } from "@reduxjs/toolkit";
import type { Cart, Paged, PooledProduct, ProductCard, ProductQuery } from "@/lib/types";
import { applyWrites, type CartSync, type CartWrite, type PendingWrite } from "./cart-sync";

/** Same origin: Next rewrites /api/v1/store to the API, so the cart cookie is first-party. */
const baseUrl = `${typeof window === "undefined" ? "" : window.location.origin}/api/v1/store`;

/** Leaves out filters that are not set; the API reads an empty one as unset but not "undefined". */
const filters = (query: ProductQuery) =>
  Object.fromEntries(Object.entries(query).filter(([, value]) => value !== undefined && value !== ""));

export type AddRequest = { variantId: string; quantity: number; max: number };
export type AddResult = { added: number; total: number; available: boolean };

const lineUrl = (variantId: string) => `/cart/lines/${encodeURIComponent(variantId)}`;

export const storeApi = createApi({
  reducerPath: "storeApi",
  // The timeout also stops one hung request from holding up the cart writes queued behind it.
  baseQuery: fetchBaseQuery({ baseUrl, timeout: 15000 }),
  tagTypes: ["Cart"],
  endpoints: (build) => ({
    getCart: build.query<Cart, void>({
      async queryFn(_arg, api, _options, baseQuery) {
        const sync = api.extra as CartSync;
        const result = await sync.run(async () => {
          const response = await baseQuery("/cart");
          if (response.data) sync.confirmed = response.data as Cart;
          return response;
        });
        if (result.error) return { error: result.error };
        return { data: applyWrites(result.data as Cart, sync.pending) };
      },
      providesTags: ["Cart"],
    }),
    setCartLine: build.mutation<Cart, CartWrite>({
      async queryFn({ variantId, quantity }, api, _options, baseQuery) {
        const sync = api.extra as CartSync;
        const ofVariant = (l: { variantId: string }) => l.variantId === variantId;
        const line = sync.confirmed?.lines.find(ofVariant) ?? sync.pending.findLast(ofVariant)?.line;
        const write: PendingWrite = { variantId, quantity, line };
        sync.pending.push(write);
        showCart(api.dispatch as CartDispatch, sync);
        const result = await sync.run(async () => {
          try {
            const response = await baseQuery({
              url: lineUrl(variantId),
              method: "PUT",
              body: { quantity },
            });
            if (response.data) sync.confirmed = response.data as Cart;
            return response;
          } finally {
            sync.pending.splice(sync.pending.indexOf(write), 1);
            showCart(api.dispatch as CartDispatch, sync);
          }
        });
        return result.error ? { error: result.error as FetchBaseQueryError } : { data: result.data as Cart };
      },
      // After a failure, ask what the server really holds: a timed-out write may have arrived.
      invalidatesTags: (_result, error) => (error ? ["Cart"] : []),
    }),
    // The API only sets a quantity, so the cart is read first (another tab may have changed it). Both
    // requests are one turn in the queue, or two adds would each count from the same quantity.
    addCartLine: build.mutation<AddResult, AddRequest>({
      async queryFn({ variantId, quantity, max }, api, _options, baseQuery) {
        const sync = api.extra as CartSync;
        return sync.run(async () => {
          const read = await baseQuery("/cart");
          if (read.error) return { error: read.error };
          sync.confirmed = read.data as Cart;
          const held = sync.confirmed.lines.find((l) => l.variantId === variantId);
          const current = held?.quantity ?? 0;
          const wanted = Math.min(current + quantity, max);
          if (wanted <= current) {
            showCart(api.dispatch as CartDispatch, sync);
            return { data: { added: 0, total: current, available: held?.available ?? true } };
          }

          const written = await baseQuery({ url: lineUrl(variantId), method: "PUT", body: { quantity: wanted } });
          if (written.error) return { error: written.error };
          sync.confirmed = written.data as Cart;
          showCart(api.dispatch as CartDispatch, sync);
          const line = sync.confirmed.lines.find((l) => l.variantId === variantId);
          const total = line?.quantity ?? 0;
          return { data: { added: Math.max(total - current, 0), total, available: line?.available ?? false } };
        });
      },
      invalidatesTags: (_result, error) => (error ? ["Cart"] : []),
    }),
    getProducts: build.query<Paged<ProductCard>, ProductQuery>({
      query: (query) => ({ url: "/products", params: filters(query) }),
    }),
    getRecommendationPool: build.query<PooledProduct[], void>({
      query: () => "/recommendation-pool",
    }),
  }),
});

/** Puts the cart as it should look into getCart's cache. */
// The state the cache helpers below expect is the slice they live in.
type CartDispatch = ThunkDispatch<Parameters<ReturnType<typeof storeApi.endpoints.getCart.select>>[0], unknown, UnknownAction>;

function showCart(dispatch: CartDispatch, sync: CartSync) {
  if (!sync.confirmed) return;
  const cart = applyWrites(sync.confirmed, sync.pending);
  const patched = dispatch(storeApi.util.updateQueryData("getCart", undefined, () => cart));
  // Nothing to patch when the cart was never read.
  if (!patched.patches.length) void dispatch(storeApi.util.upsertQueryData("getCart", undefined, cart));
}

export const { useGetCartQuery, useSetCartLineMutation, useGetProductsQuery, useLazyGetRecommendationPoolQuery } =
  storeApi;
