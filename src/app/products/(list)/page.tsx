import type { Metadata } from "next";
import ProductListing from "@/components/listing/ProductListing";
import { apiGet } from "@/lib/api";
import { canonicalPath, parseListingParams } from "@/lib/listing";
import { categoryMetadata, pageMetadata } from "@/lib/seo";
import type { PublicCategory } from "@/lib/types";

export async function generateMetadata({ searchParams }: PageProps<"/products">): Promise<Metadata> {
  const raw = await searchParams;
  const categories = parseListingParams(raw).category ? await apiGet<PublicCategory[]>("/store/categories") : [];
  const query = parseListingParams(raw, { categories: categories.map((c) => c.slug) });
  const found = categories.find((c) => c.slug === query.category);
  const path = canonicalPath(query);
  return found ? categoryMetadata(found, path) : pageMetadata({ title: "All products", path });
}

export default async function ProductsPage({ searchParams }: PageProps<"/products">) {
  return <ProductListing basePath="/products" searchParams={await searchParams} />;
}
