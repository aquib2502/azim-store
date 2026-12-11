import Link from "next/link";
import { formatPrice, getCategory } from "@/lib/catalog";
import type { Product } from "@/lib/legacy-types";
import ProductImage from "./ProductImage";

export default function ProductCard({ product, note }: { product: Product; note?: string }) {
  return (
    <article className="group relative flex h-full flex-col">
      <div className="relative aspect-[4/5] overflow-hidden rounded-[4px] bg-wash">
        <ProductImage product={product} sizes="(min-width: 1024px) 300px, (min-width: 640px) 33vw, 50vw" />
      </div>
      <p className="mt-3 text-sm text-muted">{getCategory(product.category).short}</p>
      <h3 className="mt-1 text-lg leading-snug sm:text-xl">
        {/* The stretched link makes the whole card clickable. */}
        <Link href={`/products/${product.slug}`} className="underline-offset-4 group-hover:underline after:absolute after:inset-0">{product.name}</Link>
      </h3>
      {note && <p className="mt-2 text-sm text-muted">{note}</p>}
      <div className="mt-auto pt-3">
        <p className={product.price === undefined ? "text-sm text-muted" : "font-semibold"}>{formatPrice(product.price)}</p>
      </div>
    </article>
  );
}
