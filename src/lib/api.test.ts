// @vitest-environment node
import { beforeEach, describe, expect, it, vi } from "vitest";
import { apiGet } from "./api";

vi.mock("next/server", () => ({ connection: vi.fn(async () => {}) }));
vi.mock("next/navigation", () => ({
  notFound: () => {
    throw new Error("NEXT_NOT_FOUND");
  },
}));

const fetchMock = vi.fn();
const answer = (status: number, body: unknown) => fetchMock.mockResolvedValue(Response.json(body, { status }));
const sent = () => fetchMock.mock.calls[0] as [string, RequestInit & { next?: { revalidate?: number } }];

beforeEach(() => {
  fetchMock.mockReset();
  vi.stubGlobal("fetch", fetchMock);
  vi.stubEnv("API_URL", "http://api.test:4001/");
  vi.stubEnv("INTERNAL_API_KEY", "");
});

describe("apiGet", () => {
  it("reads from API_URL under /api/v1 and refreshes within a minute", async () => {
    answer(200, { shopName: "A" });
    await expect(apiGet("/store/settings")).resolves.toEqual({ shopName: "A" });
    const [url, init] = sent();
    expect(url).toBe("http://api.test:4001/api/v1/store/settings");
    expect(init.next).toEqual({ revalidate: 60 });
    expect(init.cache).toBeUndefined();
    expect(init.headers).toEqual({});
  });

  it("keeps a path prefix in API_URL, as the rewrites do", async () => {
    vi.stubEnv("API_URL", "http://api.test/shop");
    answer(200, []);
    await apiGet("/store/categories");
    expect(sent()[0]).toBe("http://api.test/shop/api/v1/store/categories");
  });

  it("does not cache when revalidate is false", async () => {
    answer(200, []);
    await apiGet("/store/products?q=a%26b", { revalidate: false });
    const [url, init] = sent();
    expect(url).toBe("http://api.test:4001/api/v1/store/products?q=a%26b");
    expect(init.cache).toBe("no-store");
    expect(init.next).toBeUndefined();
  });

  it("sends the internal key when one is set", async () => {
    vi.stubEnv("INTERNAL_API_KEY", "k".repeat(32));
    answer(200, []);
    await apiGet("/store/categories");
    expect(sent()[1].headers).toEqual({ "x-internal-key": "k".repeat(32) });
  });

  it("gives up after 8 seconds", async () => {
    const timeout = vi.spyOn(AbortSignal, "timeout");
    answer(200, []);
    await apiGet("/store/categories");
    expect(timeout).toHaveBeenCalledWith(8000);
    expect(sent()[1].signal).toBe(timeout.mock.results[0].value);
  });

  it("is a 404 page when the API says not found", async () => {
    answer(404, { error: { code: "NOT_FOUND", message: "Product not found" } });
    await expect(apiGet("/store/products/gone")).rejects.toThrow("NEXT_NOT_FOUND");
  });

  it("throws on any other failure", async () => {
    answer(500, { error: { code: "INTERNAL", message: "Something went wrong" } });
    await expect(apiGet("/store/home")).rejects.toThrow("API 500 for /store/home");
  });

  it.each(["/store/products/../../admin/users", "/store/%2e%2e/admin/users", "/admin/users"])(
    "never leaves the public routes: %s",
    async (path) => {
      await expect(apiGet(path)).rejects.toThrow("NEXT_NOT_FOUND");
      expect(fetchMock).not.toHaveBeenCalled();
    },
  );
});
