import type { Metadata } from "next";
import ProductListing from "@/components/listing/ProductListing";
import { apiGet } from "@/lib/api";
import { categoryPath } from "@/lib/listing";
import type { PublicCategory } from "@/lib/types";

export async function generateMetadata({ params }: PageProps<"/category/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const category = (await apiGet<PublicCategory[]>("/store/categories")).find((c) => c.slug === slug);
  return category ? { title: category.name, description: category.description || undefined } : {};
}

export default async function CategoryPage({ params, searchParams }: PageProps<"/category/[slug]">) {
  const { slug } = await params;
  return <ProductListing basePath={categoryPath(slug)} fixedCategory={slug} searchParams={await searchParams} />;
}
