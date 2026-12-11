import type { StockInfo } from "./types";

/** What to say about stock, or nothing: only scarcity and absence are worth a line. */
export function stockMessage({ state, remaining }: StockInfo): string | null {
  if (state === "sold_out") return "Sold out";
  if (state === "low" && remaining !== null) return `Only ${remaining} left`;
  return null;
}
