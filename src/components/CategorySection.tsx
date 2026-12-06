import { categories } from "@/data/categories";
import CategoryCard from "./CategoryCard";

export default function CategorySection() {
  const [books, caps, miswak, fragrance] = categories;
  return (
    <section id="categories" className="wrap scroll-mt-20 py-16 sm:py-24">
      <h2 className="h-section">Shop by category</h2>
      <p className="mt-3 max-w-xl text-muted">Go straight to what you came for.</p>
      <div className="mt-10 grid gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-[1.35fr_1fr_1fr]">
        <CategoryCard category={books} className="lg:row-span-2" />
        <CategoryCard category={caps} className="lg:col-span-2" />
        <CategoryCard category={miswak} />
        <CategoryCard category={fragrance} />
      </div>
    </section>
  );
}
