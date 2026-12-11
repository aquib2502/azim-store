import type { PublicSection } from "@/lib/types";
import CategoryCard from "./CategoryCard";

type Content = Extract<PublicSection, { type: "category_tiles" }>["content"];

// The mosaic is drawn for exactly four: one tall, one wide, two small.
const MOSAIC = ["lg:row-span-2", "lg:col-span-2", "", ""];

/** Columns for any other number, chosen to leave as few gaps in the last row as the width allows. */
function columns(count: number) {
  if (count === 1) return "max-w-xl";
  if (count === 2) return "sm:grid-cols-2";
  if (count % 3 !== 0 && (count % 4 === 0 || count > 6)) return "sm:grid-cols-2 lg:grid-cols-4";
  if (count === 3) return "md:grid-cols-3";
  return "sm:grid-cols-2 lg:grid-cols-3";
}

export default function CategorySection({ content, anchor }: { content: Content; anchor?: string }) {
  const { heading, text, categories } = content;
  const mosaic = categories.length === 4;
  return (
    <section id={anchor} className="wrap scroll-mt-20 py-16 wrap-anywhere sm:py-24">
      <h2 className="h-section">{heading}</h2>
      {text && <p className="mt-3 max-w-xl text-muted">{text}</p>}
      <div className={`mt-10 grid gap-x-6 gap-y-10 ${mosaic ? "sm:grid-cols-2 lg:grid-cols-[1.35fr_1fr_1fr]" : columns(categories.length)}`}>
        {categories.map((category, i) => (
          <CategoryCard
            key={`${category.id}-${i}`}
            category={category}
            className={mosaic ? MOSAIC[i] : ""}
            imageClass={mosaic ? "min-h-60 flex-1" : "aspect-[4/3]"}
          />
        ))}
      </div>
    </section>
  );
}
