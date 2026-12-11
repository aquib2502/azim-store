import type { Metadata } from "next";
import ProductListing from "@/components/listing/ProductListing";
import { apiGet } from "@/lib/api";
import { parseListingParams } from "@/lib/listing";
import type { PublicCategory } from "@/lib/types";

export async function generateMetadata({ searchParams }: PageProps<"/products">): Promise<Metadata> {
  const { category } = parseListingParams(await searchParams);
  const found = category ? (await apiGet<PublicCategory[]>("/store/categories")).find((c) => c.slug === category) : undefined;
  return { title: found?.name ?? "All products" };
}

export default async function ProductsPage({ searchParams }: PageProps<"/products">) {
  return <ProductListing basePath="/products" searchParams={await searchParams} />;
}
