import { existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { apiGet } from "@/lib/api";
import { category, publicProduct } from "@/test-fixtures";
import CategoryPage from "./category/[slug]/page";
import ProductPage, { generateMetadata } from "./products/[slug]/page";

vi.mock("@/lib/api", () => ({ apiGet: vi.fn() }));
vi.mock("next/navigation", () => ({
  useRouter: () => ({}),
  notFound: vi.fn(() => { throw new Error("not found"); }),
}));

const params = (slug: string) => ({ params: Promise.resolve({ slug }), searchParams: Promise.resolve({}) });

beforeEach(() => vi.clearAllMocks());

// A loading.tsx starts the response with a 200 before the page can say "not found". So none may sit
// above a page that looks something up by its address.
describe("loading states", () => {
  const has = (path: string) => existsSync(fileURLToPath(new URL(path, import.meta.url)));

  it("are on the pages that cannot be missing, and nowhere above a slug", () => {
    expect(["./(home)/loading.tsx", "./products/(list)/loading.tsx"].map(has)).toEqual([true, true]);
    for (const path of ["./loading.tsx", "./products/loading.tsx", "./products/[slug]/loading.tsx", "./category/loading.tsx", "./category/[slug]/loading.tsx"]) {
      expect(has(path), path).toBe(false);
    }
  });
});

describe("product page", () => {
  it("reads the product uncached, and its address encoded", async () => {
    vi.mocked(apiGet).mockResolvedValue(publicProduct({ title: "Thobe & Co", description: "Soft." }));
    const metadata = await generateMetadata(params("a/b?"));
    expect(apiGet).toHaveBeenCalledWith("/store/products/a%2Fb%3F", { revalidate: false });
    expect(metadata).toMatchObject({
      title: "Thobe & Co",
      description: "Soft.",
      alternates: { canonical: "http://localhost:3000/products/cotton-thobe" },
      openGraph: { images: [{ url: "http://localhost:3000/media/m1.webp" }] },
    });
  });

  it("fails before drawing anything for an unknown or hidden product", async () => {
    vi.mocked(apiGet).mockRejectedValue(new Error("not found"));
    await expect(ProductPage(params("nope"))).rejects.toThrow("not found");
  });
});

describe("category page", () => {
  it("is not found before anything is drawn", async () => {
    vi.mocked(apiGet).mockResolvedValue([category(1, { slug: "books" })]);
    await expect(CategoryPage(params("sofas"))).rejects.toThrow("not found");
    await expect(CategoryPage(params("books"))).resolves.toBeTruthy();
  });
});
