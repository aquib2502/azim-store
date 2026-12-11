import Image from "next/image";
import Link from "next/link";
import { stockMessage } from "@/lib/stock";
import type { ProductCard as Card } from "@/lib/types";
import LinkPending from "./LinkPending";
import Price from "./Price";

const SIZES = "(min-width: 1024px) 300px, (min-width: 640px) 33vw, 50vw";

function Picture({ image, title }: { image: Card["image"]; title: string }) {
  if (!image) return null;
  if (image.display === "photo") return <Image src={image.media.path} alt={title} fill sizes={SIZES} className="object-cover" />;
  return (
    <span className="absolute inset-[8%] transition-transform duration-500 ease-out-expo group-hover:-translate-y-1.5">
      <Image src={image.media.path} alt={title} fill sizes={SIZES} className="object-shadow object-contain" />
    </span>
  );
}

export default function ProductCard({ product, note }: { product: Card; note?: string }) {
  const stock = stockMessage(product.stock);
  return (
    <article className="group relative flex h-full flex-col wrap-anywhere">
      <div className="relative aspect-[4/5] overflow-hidden rounded-[4px] bg-wash">
        <Picture image={product.image} title={product.title} />
      </div>
      <p className="mt-3 text-sm text-muted">{product.category.shortName}</p>
      <h3 className="mt-1 text-lg leading-snug sm:text-xl">
        {/* The stretched link makes the whole card clickable. */}
        <Link href={`/products/${product.slug}`} className="underline-offset-4 group-hover:underline after:absolute after:inset-0">
          {product.title}
          <LinkPending />
        </Link>
      </h3>
      {note && <p className="mt-2 text-sm text-muted">{note}</p>}
      {/* The price sits on the card's bottom edge, so prices line up across a row. */}
      <div className="mt-auto pt-3">
        {stock && <p className={`mb-1 text-sm font-medium ${product.stock.state === "low" ? "text-brass" : "text-ink"}`}>{stock}</p>}
        <Price pricePaise={product.pricePaise} salePricePaise={product.salePricePaise} hasPriceRange={product.hasPriceRange} />
      </div>
    </article>
  );
}
