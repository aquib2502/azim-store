import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { products } from "@/data/products";
import ProductCard from "./ProductCard";

const ids = ["sunnaten", "caps-knit", "namaaz", "miswak", "chahal", "attar", "muawin", "burner"];

export default function FeaturedProducts() {
  const featured = ids.map((id) => products.find((p) => p.id === id)!);
  return (
    <section className="border-t border-line py-16 sm:py-24">
      <div className="wrap">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <h2 className="h-section">Featured products</h2>
          <Link href="/products" className="text-link">View all products <ArrowRight className="size-4" aria-hidden /></Link>
        </div>
        <ul className="mt-10 grid grid-cols-2 gap-x-3 gap-y-10 sm:gap-x-6 md:grid-cols-4">
          {featured.map((p) => (
            <li key={p.id}><ProductCard product={p} /></li>
          ))}
        </ul>
      </div>
    </section>
  );
}
