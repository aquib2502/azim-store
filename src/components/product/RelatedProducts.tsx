import { apiGet } from "@/lib/api";
import type { ProductCard as Card } from "@/lib/types";
import ProductCard from "./ProductCard";

export default async function RelatedProducts({ slug }: { slug: string }) {
  // Uncached like the product: the cards show price and stock. A failure here must not cost the page.
  const related = await apiGet<Card[]>(`/store/products/${encodeURIComponent(slug)}/related`, { revalidate: false }).catch((error: unknown) => {
    console.error(`No related products: ${error instanceof Error ? error.message : String(error)}`);
    return [];
  });
  if (related.length === 0) return null;

  return (
    <section className="mt-20 border-t border-line pt-12">
      <h2 className="h-section mb-8">Related products</h2>
      <ul className="grid grid-cols-2 gap-x-3 gap-y-10 sm:gap-x-6 md:grid-cols-3 lg:grid-cols-4">
        {related.map((product) => (
          <li key={product.id}><ProductCard product={product} /></li>
        ))}
      </ul>
    </section>
  );
}
