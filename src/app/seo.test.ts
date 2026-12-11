import { beforeEach, describe, expect, it, vi } from "vitest";
import { apiGet } from "@/lib/api";
import { category } from "@/test-fixtures";
import robots from "./robots";
import sitemap from "./sitemap";

vi.mock("@/lib/api", () => ({ apiGet: vi.fn() }));
vi.mock("next/server", () => ({ connection: vi.fn() }));
beforeEach(() => vi.stubEnv("SITE_URL", "https://shop.example/"));

describe("sitemap", () => {
  it("lists the pages that exist, at their canonical addresses", async () => {
    vi.mocked(apiGet).mockImplementation(async (path) =>
      (path === "/store/sitemap"
        ? { products: ["namaz"], categories: ["books", "thobes"], pages: ["about"] }
        : [category(1, { slug: "books" }), category(2, { slug: "thobes", productCount: 0 })]) as never,
    );
    expect((await sitemap()).map((entry) => entry.url)).toEqual(
      ["/", "/products", "/recommend", "/category/books", "/products/namaz", "/about"].map((path) => `https://shop.example${path}`),
    );
  });

  it("fails rather than telling crawlers the shop is empty", async () => {
    vi.mocked(apiGet).mockRejectedValue(new Error("down"));
    await expect(sitemap()).rejects.toThrow("down");
  });
});

describe("robots", () => {
  it("points to the sitemap on the shop's own address", async () => {
    expect(await robots()).toEqual({ rules: { userAgent: "*", allow: "/", disallow: "/api/" }, sitemap: "https://shop.example/sitemap.xml" });
  });
});
