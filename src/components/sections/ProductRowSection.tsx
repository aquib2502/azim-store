import { ArrowRight } from "lucide-react";
import Link from "next/link";
import ProductCard from "@/components/product/ProductCard";
import type { PublicSection } from "@/lib/types";

type Content = Extract<PublicSection, { type: "product_row" }>["content"];

export default function ProductRowSection({ content: { heading, products } }: { content: Content }) {
  return (
    <section className="border-t border-line py-16 wrap-anywhere sm:py-24">
      <div className="wrap">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <h2 className="h-section">{heading}</h2>
          <Link href="/products" className="text-link">View all products <ArrowRight className="size-4" aria-hidden /></Link>
        </div>
        <ul className="mt-10 grid grid-cols-2 gap-x-3 gap-y-10 sm:gap-x-6 md:grid-cols-4">
          {products.map((product, i) => (
            <li key={`${product.id}-${i}`}><ProductCard product={product} /></li>
          ))}
        </ul>
      </div>
    </section>
  );
}
