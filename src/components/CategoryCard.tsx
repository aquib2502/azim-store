import { ArrowRight } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { countIn } from "@/lib/catalog";
import type { Category } from "@/lib/legacy-types";

export default function CategoryCard({ category, className = "" }: { category: Category; className?: string }) {
  const count = countIn(category.id);
  const contain = category.id === "books" || category.id === "miswak";
  return (
    <Link href={`/products?category=${category.id}`} className={`group flex flex-col ${className}`}>
      <div className="relative min-h-60 flex-1 overflow-hidden rounded-[4px] bg-wash">
        <Image
          src={category.image}
          alt=""
          fill
          sizes="(min-width: 1024px) 600px, 100vw"
          className={`${contain ? "object-shadow object-contain p-7" : "object-cover object-[50%_70%]"}`}
        />
      </div>
      <h3 className="mt-4 text-2xl">{category.name}</h3>
      <p className="mt-1 text-muted">{category.description}</p>
      <span className="mt-1 inline-flex min-h-11 items-center gap-2 font-medium text-olive">
        Explore {count} {count === 1 ? "product" : "products"}
        <ArrowRight aria-hidden className="size-4 transition-transform duration-300 group-hover:translate-x-1" />
      </span>
    </Link>
  );
}
