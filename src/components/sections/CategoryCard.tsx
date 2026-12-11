import { ArrowRight } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { categoryHref } from "@/lib/shop";
import type { PublicCategory } from "@/lib/types";

export default function CategoryCard({ category, className = "", imageClass }: { category: PublicCategory; className?: string; imageClass: string }) {
  const { name, shortName, slug, description, image, imageDisplay, productCount: count } = category;
  return (
    <Link href={categoryHref(slug)} className={`group flex flex-col ${className}`}>
      <div className={`relative overflow-hidden rounded-[4px] bg-wash ${imageClass}`}>
        {image && (
          <Image
            src={image.path}
            alt=""
            fill
            sizes="(min-width: 1024px) 600px, 100vw"
            className={imageDisplay === "cover" ? "object-shadow object-contain p-7" : "object-cover object-[50%_70%]"}
          />
        )}
      </div>
      <h3 className="mt-4 text-2xl break-words">{name}</h3>
      {description && <p className="mt-1 text-muted">{description}</p>}
      <span className="mt-1 inline-flex min-h-11 items-center gap-2 font-medium text-olive">
        {count === 0 ? `Explore ${shortName}` : `Explore ${count} ${count === 1 ? "product" : "products"}`}
        <ArrowRight aria-hidden className="size-4 transition-transform duration-300 group-hover:translate-x-1" />
      </span>
    </Link>
  );
}
