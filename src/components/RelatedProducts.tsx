import { relatedProducts } from "@/lib/catalog";
import type { Product } from "@/lib/legacy-types";
import ProductGrid from "./ProductGrid";

export default function RelatedProducts({ product }: { product: Product }) {
  return (
    <section className="mt-20 border-t border-line pt-12">
      <h2 className="h-section mb-8">Related products</h2>
      <ProductGrid products={relatedProducts(product)} />
    </section>
  );
}
