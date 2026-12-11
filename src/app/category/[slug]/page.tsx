import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import ProductListing from "@/components/listing/ProductListing";
import PageSkeleton from "@/components/PageSkeleton";
import { apiGet } from "@/lib/api";
import { canonicalPath, categoryPath, parseListingParams } from "@/lib/listing";
import { categoryMetadata } from "@/lib/seo";
import type { PublicCategory } from "@/lib/types";

export async function generateMetadata({ params, searchParams }: PageProps<"/category/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const category = (await apiGet<PublicCategory[]>("/store/categories")).find((c) => c.slug === slug);
  if (!category) return {};
  return categoryMetadata(category, canonicalPath(parseListingParams(await searchParams, { fixedCategory: slug })));
}

export default async function CategoryPage({ params, searchParams }: PageProps<"/category/[slug]">) {
  const { slug } = await params;
  // Looked up before the loading state starts the response, so an unknown category answers 404.
  const categories = await apiGet<PublicCategory[]>("/store/categories");
  if (!categories.some((c) => c.slug === slug)) notFound();

  const query = await searchParams;
  return (
    <Suspense fallback={<PageSkeleton />}>
      <ProductListing basePath={categoryPath(slug)} fixedCategory={slug} searchParams={query} />
    </Suspense>
  );
}
