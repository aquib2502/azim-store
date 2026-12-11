import type { Cart } from "@/lib/types";

export type CartWrite = { variantId: string; quantity: number };

/**
 * One per store. Cart requests take turns (two first writes side by side would each create a cart),
 * and the screen shows the server's last answer with the writes still waiting applied on top, so a
 * failed write disappears without disturbing the others.
 */
export function createCartSync() {
  let tail: Promise<unknown> = Promise.resolve();
  return {
    confirmed: undefined as Cart | undefined,
    pending: [] as CartWrite[],
    run<T>(task: () => PromiseLike<T> | T): Promise<T> {
      const next = tail.then(task);
      tail = next.catch(() => {});
      return next;
    },
  };
}

export type CartSync = ReturnType<typeof createCartSync>;

/** A line not in the cart yet cannot be drawn (no title or price): it appears with the server's answer. */
export function applyWrites(cart: Cart, writes: CartWrite[]): Cart {
  return writes.reduce<Cart>(
    ({ lines }, { variantId, quantity }) => ({
      lines:
        quantity === 0
          ? lines.filter((line) => line.variantId !== variantId)
          : lines.map((line) => (line.variantId === variantId ? { ...line, quantity } : line)),
    }),
    cart,
  );
}
