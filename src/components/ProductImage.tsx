import Image from "next/image";
import type { Product } from "@/lib/legacy-types";

/** One consistent tile for every product, whatever the source photo's shape. Parent sets size. */
export default function ProductImage({ product, sizes, eager }: { product: Product; sizes: string; eager?: boolean }) {
  const loading = eager ? "eager" : "lazy";
  if (product.display === "photo") {
    return <Image src={product.image} alt={product.name} fill sizes={sizes} loading={loading} className="object-cover" />;
  }
  return (
    <span className="absolute inset-[8%] transition-transform duration-500 ease-out-expo group-hover:-translate-y-1.5">
      <Image src={product.image} alt={product.name} fill sizes={sizes} loading={loading} className="object-shadow object-contain" />
    </span>
  );
}
