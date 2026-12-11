import type { MetadataRoute } from "next";
import { apiGet } from "@/lib/api";
import { siteUrl } from "@/lib/api-url";
import { categoryPath } from "@/lib/listing";
import type { PublicCategory, Sitemap } from "@/lib/types";

// Made per request. A failed read throws: an empty list would tell search engines the pages are gone.
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [{ products, pages }, categories] = await Promise.all([
    apiGet<Sitemap>("/store/sitemap"),
    apiGet<PublicCategory[]>("/store/categories"),
  ]);
  return [
    "/",
    "/products",
    "/recommend",
    // As in the navigation, a category with nothing in it is not offered yet.
    ...categories.filter((c) => c.productCount > 0).map((c) => categoryPath(c.slug)),
    ...products.map((slug) => `/products/${encodeURIComponent(slug)}`),
    ...pages.map((slug) => `/${slug}`),
  ].map((path) => ({ url: `${siteUrl()}${path}` }));
}
