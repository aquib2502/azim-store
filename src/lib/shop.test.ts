import { afterEach, describe, expect, it, vi } from "vitest";
import { FALLBACK_SHOP, mastheadCategories, orFallback, telHref, whatsappHref } from "./shop";

const named = (...shortNames: string[]) => shortNames.map((shortName) => ({ slug: shortName, name: shortName, shortName }));
const names = (list: { shortName: string }[]) => list.map((c) => c.shortName);

afterEach(() => vi.useRealTimers());

describe("shop links", () => {
  it("makes call and WhatsApp links from the settings", () => {
    expect(telHref("+91 70210 87387")).toBe("tel:+917021087387");
    expect(telHref("(022) 2345-678")).toBe("tel:0222345678");
    expect(whatsappHref("917021087387")).toBe("https://wa.me/917021087387");
  });
});

describe("mastheadCategories", () => {
  it("keeps today's four", () => {
    const today = named("Books", "Prayer Caps", "Miswak", "Attar & Bakhoor");
    expect(names(mastheadCategories(today))).toEqual(names(today));
  });
  it("never puts more than four in the masthead", () => {
    expect(names(mastheadCategories(named("A", "B", "C", "D", "E")))).toEqual(["A", "B", "C", "D"]);
  });
  it("stops before long names would push the wordmark", () => {
    const long = named("Prayer Mats and Rugs", "Thobes and Kurtas", "Gifts for Eid");
    expect(names(mastheadCategories(long))).toEqual(["Prayer Mats and Rugs", "Thobes and Kurtas"]);
  });
});

describe("orFallback", () => {
  it("passes a value through", async () => {
    await expect(orFallback("shop", Promise.resolve(1), 2)).resolves.toBe(1);
  });
  it("uses the fallback when the request fails", async () => {
    const log = vi.spyOn(console, "error").mockImplementation(() => {});
    await expect(orFallback("shop", Promise.reject(new Error("down")), FALLBACK_SHOP)).resolves.toBe(FALLBACK_SHOP);
    expect(log).toHaveBeenCalledOnce();
  });
  it("does not make the page wait for a slow API", async () => {
    vi.useFakeTimers();
    const log = vi.spyOn(console, "error").mockImplementation(() => {});
    const result = orFallback("shop", new Promise<number>(() => {}), 2, 2500);
    await vi.advanceTimersByTimeAsync(2500);
    await expect(result).resolves.toBe(2);
    expect(log).toHaveBeenCalledOnce();
  });
});
