import type { Cart, CartLine } from "@/lib/types";

export type CartWrite = { variantId: string; quantity: number };
/** `line` is the line as it was when the write was made, to draw it again if it has meanwhile gone. */
export type PendingWrite = CartWrite & { line?: CartLine };

/**
 * One per store. Cart requests take turns (two first writes side by side would each create a cart),
 * and the screen shows the server's last answer with the writes still waiting applied on top, so a
 * failed write disappears without disturbing the others.
 */
export function createCartSync() {
  let tail: Promise<unknown> = Promise.resolve();
  return {
    confirmed: undefined as Cart | undefined,
    pending: [] as PendingWrite[],
    run<T>(task: () => PromiseLike<T> | T): Promise<T> {
      const next = tail.then(task);
      tail = next.catch(() => {});
      return next;
    },
  };
}

export type CartSync = ReturnType<typeof createCartSync>;

/**
 * Only the last write waiting for a variant counts: it says what the shopper wants now. A line never
 * seen cannot be drawn (no title or price), so it appears with the server's answer.
 */
export function applyWrites(cart: Cart, writes: PendingWrite[]): Cart {
  let { lines } = cart;
  for (const { variantId, quantity, line } of new Map(writes.map((w) => [w.variantId, w])).values()) {
    if (quantity === 0) lines = lines.filter((l) => l.variantId !== variantId);
    else if (lines.some((l) => l.variantId === variantId)) {
      lines = lines.map((l) => (l.variantId === variantId ? { ...l, quantity } : l));
    } else if (line) lines = [...lines, { ...line, quantity }];
  }
  return { lines };
}
