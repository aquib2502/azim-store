import { ChevronRight } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { cache, Suspense } from "react";
import ProductDetails from "@/components/product/ProductDetails";
import RelatedProducts from "@/components/product/RelatedProducts";
import { apiGet } from "@/lib/api";
import { siteUrl } from "@/lib/api-url";
import { jsonLdText, productDescription, productJsonLd } from "@/lib/product-seo";
import { categoryHref } from "@/lib/shop";
import type { PublicProduct } from "@/lib/types";

/** Never cached, so price and stock are current. Once per request, for the metadata and the page. */
const getProduct = cache((slug: string) =>
  apiGet<PublicProduct>(`/store/products/${encodeURIComponent(slug)}`, { revalidate: false }),
);

export async function generateMetadata({ params }: PageProps<"/products/[slug]">): Promise<Metadata> {
  const product = await getProduct((await params).slug);
  const description = productDescription(product);
  const url = `${siteUrl()}/products/${product.slug}`;
  const [image] = product.images;
  return {
    title: product.title,
    description,
    alternates: { canonical: url },
    openGraph: {
      type: "website",
      title: product.title,
      description,
      url,
      ...(image && {
        images: [{ url: `${siteUrl()}${image.media.path}`, width: image.media.width, height: image.media.height, alt: image.media.alt || product.title }],
      }),
    },
  };
}

const crumb = "inline-block py-2 hover:underline";

// No loading.tsx may sit above this page: an unknown or hidden slug has to answer 404, which only works
// while nothing has been sent. So the product is awaited here, before anything is drawn.
export default async function ProductPage({ params }: PageProps<"/products/[slug]">) {
  const product = await getProduct((await params).slug);
  const trail = [
    { href: "/", label: "Home" },
    { href: "/products", label: "All products" },
    { href: categoryHref(product.category.slug), label: product.category.shortName },
  ];

  return (
    <div className="wrap py-6 pb-20 wrap-anywhere">
      <nav aria-label="Breadcrumb" className="mb-6">
        <ol className="flex flex-wrap items-center gap-2 text-sm text-muted">
          {trail.map((t) => (
            <li key={t.href} className="flex items-center gap-2">
              <Link className={crumb} href={t.href}>{t.label}</Link>
              <ChevronRight className="size-4" aria-hidden />
            </li>
          ))}
          <li aria-current="page" className="text-ink">{product.title}</li>
        </ol>
      </nav>
      {/* key resets the choices when moving between products */}
      <ProductDetails key={product.id} product={product} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdText(productJsonLd(product, siteUrl())) }} />
      <Suspense>
        <RelatedProducts slug={product.slug} />
      </Suspense>
    </div>
  );
}
