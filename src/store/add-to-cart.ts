import { storeApi } from "./store-api";
import type { AppStore } from "./index";

/**
 * Adds to a line. The API only sets a quantity, so the cart is read afresh first (another tab may have
 * changed it) and the line is set to what it holds plus what was chosen, up to `max`.
 */
export async function addToCart(
  dispatch: AppStore["dispatch"],
  { variantId, quantity, max }: { variantId: string; quantity: number; max: number },
): Promise<{ added: number; total: number; available: boolean }> {
  const cart = await dispatch(
    storeApi.endpoints.getCart.initiate(undefined, { subscribe: false, forceRefetch: true }),
  ).unwrap();
  const held = cart.lines.find((line) => line.variantId === variantId);
  const current = held?.quantity ?? 0;
  const wanted = Math.min(current + quantity, max);
  if (wanted <= current) return { added: 0, total: current, available: held?.available ?? true };

  const after = await dispatch(storeApi.endpoints.setCartLine.initiate({ variantId, quantity: wanted })).unwrap();
  const line = after.lines.find((l) => l.variantId === variantId);
  const total = line?.quantity ?? 0;
  return { added: Math.max(total - current, 0), total, available: line?.available ?? false };
}
