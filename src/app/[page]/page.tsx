import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { cache } from "react";
import PageBody from "@/components/PageBody";
import ShopDetails from "@/components/ShopDetails";
import { apiGet } from "@/lib/api";
import { pageMetadata } from "@/lib/seo";
import { getShell } from "@/lib/shell";
import type { Page, PageSlug } from "@/lib/types";

const SLUGS: readonly PageSlug[] = ["about", "contact", "faq", "shipping", "returns", "privacy", "terms"];

/**
 * Any other address is not found without asking the API. Never cached: Next keeps serving a cached
 * answer when the next one is a 404, so a page the owner switched off would stay up.
 */
const getPage = cache(async (slug: string) => {
  if (!SLUGS.includes(slug as PageSlug)) notFound();
  return apiGet<Page>(`/store/pages/${slug}`, { revalidate: false });
});

export async function generateMetadata({ params }: PageProps<"/[page]">): Promise<Metadata> {
  const { slug, title } = await getPage((await params).page);
  return pageMetadata({ title, path: `/${slug}` });
}

// No loading.tsx may sit above this page, or an unknown or inactive page would answer 200.
export default async function ContentPage({ params }: PageProps<"/[page]">) {
  const page = await getPage((await params).page);
  const contact = page.slug === "contact" ? (await getShell()).shop : null;

  return (
    <div className="wrap py-10 pb-24 wrap-anywhere sm:py-14">
      <h1 className="text-4xl sm:text-5xl">{page.title}</h1>
      <div className={`mt-6 ${contact ? "grid gap-10 lg:grid-cols-[minmax(0,1fr)_22rem] lg:items-start lg:gap-12" : ""}`}>
        <PageBody>{page.body}</PageBody>
        {contact && <ShopDetails shop={contact} />}
      </div>
    </div>
  );
}
