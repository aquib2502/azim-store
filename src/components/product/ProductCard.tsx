import Image from "next/image";
import Link from "next/link";
import { formatPaise, percentOff } from "@/lib/money";
import { stockMessage } from "@/lib/stock";
import type { ProductCard as Card } from "@/lib/types";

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

function Price({ pricePaise, salePricePaise, hasPriceRange }: Card) {
  const paid = salePricePaise ?? pricePaise;
  if (paid === null) return <p className="text-sm text-muted">{formatPaise(null)}</p>;
  const off = percentOff(pricePaise, salePricePaise);
  const was = salePricePaise !== null && pricePaise !== null && salePricePaise < pricePaise ? pricePaise : null;
  return (
    <p className="flex flex-wrap items-baseline gap-x-2 tabular-nums">
      <span className="font-semibold">
        {hasPriceRange && "From "}
        {was !== null && <span className="sr-only">Sale price </span>}
        {formatPaise(paid)}
      </span>
      {was !== null && (
        <span className="text-sm text-muted">
          <span className="sr-only">Regular price </span>
          <s>{formatPaise(was)}</s>
        </span>
      )}
      {off > 0 && <span className="text-sm font-medium text-olive">{off}% off</span>}
    </p>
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
        <Link href={`/products/${product.slug}`} className="underline-offset-4 group-hover:underline after:absolute after:inset-0">{product.title}</Link>
      </h3>
      {note && <p className="mt-2 text-sm text-muted">{note}</p>}
      {/* The price sits on the card's bottom edge, so prices line up across a row. */}
      <div className="mt-auto pt-3">
        {stock && <p className={`mb-1 text-sm font-medium ${product.stock.state === "low" ? "text-brass" : "text-ink"}`}>{stock}</p>}
        <Price {...product} />
      </div>
    </article>
  );
}
