import { ChevronRight } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import ProductDetails from "@/components/ProductDetails";
import RelatedProducts from "@/components/RelatedProducts";
import { products } from "@/data/products";
import { getCategory, getProduct } from "@/lib/catalog";

type Props = { params: Promise<{ slug: string }> };

export const dynamicParams = false;
export const generateStaticParams = () => products.map((p) => ({ slug: p.slug }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const product = getProduct((await params).slug);
  return product ? { title: product.name, description: product.description } : {};
}

const crumb = "inline-block py-2 hover:underline";

export default async function ProductPage({ params }: Props) {
  const product = getProduct((await params).slug);
  if (!product) notFound();
  const category = getCategory(product.category);
  const trail = [
    { href: "/", label: "Home" },
    { href: "/products", label: "All products" },
    { href: `/products?category=${category.id}`, label: category.short },
  ];

  return (
    <div className="wrap py-6 pb-20">
      <nav aria-label="Breadcrumb" className="mb-6">
        <ol className="flex flex-wrap items-center gap-2 text-sm text-muted">
          {trail.map((t) => (
            <li key={t.href} className="flex items-center gap-2">
              <Link className={crumb} href={t.href}>{t.label}</Link>
              <ChevronRight className="size-4" aria-hidden />
            </li>
          ))}
          <li aria-current="page" className="text-ink">{product.name}</li>
        </ol>
      </nav>
      {/* key resets quantity and confirmation when moving between products */}
      <ProductDetails key={product.id} product={product} />
      <RelatedProducts product={product} />
    </div>
  );
}
