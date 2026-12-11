import { categories } from "@/data/categories";
import { products } from "@/data/products";
import type { CategoryId, Product } from "./legacy-types";

export type SortKey = "featured" | "az" | "za";

export const getCategory = (id: CategoryId) => categories.find((c) => c.id === id)!;
export const getProduct = (slug: string) => products.find((p) => p.slug === slug);
export const countIn = (id: CategoryId) => products.filter((p) => p.category === id).length;
export const isCategory = (v: string | null): v is CategoryId =>
  categories.some((c) => c.id === v);

export const formatPrice = (price?: number) =>
  price === undefined ? "Price on request" : `₹${price.toLocaleString("en-IN")}`;

export function searchProducts(list: Product[], query: string) {
  const words = query.toLowerCase().split(/\s+/).filter(Boolean);
  if (!words.length) return list;
  return list.filter((p) => {
    const text = [p.name, p.description, getCategory(p.category).name, ...p.tags]
      .join(" ")
      .toLowerCase();
    return words.every((w) => text.includes(w));
  });
}

export function sortProducts(list: Product[], sort: SortKey) {
  const copy = [...list];
  if (sort === "az") return copy.sort((a, b) => a.name.localeCompare(b.name));
  if (sort === "za") return copy.sort((a, b) => b.name.localeCompare(a.name));
  return copy.sort((a, b) => Number(!!b.featured) - Number(!!a.featured));
}

export function relatedProducts(product: Product, limit = 4) {
  const shared = (p: Product) =>
    p.tags.filter((t) => product.tags.includes(t)).length +
    p.needs.filter((n) => product.needs.includes(n)).length +
    (p.category === product.category ? 5 : 0);
  return products
    .filter((p) => p.id !== product.id)
    .sort((a, b) => shared(b) - shared(a))
    .slice(0, limit);
}
