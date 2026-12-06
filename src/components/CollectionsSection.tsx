import { ArrowRight } from "lucide-react";
import Image from "next/image";
import Link from "next/link";

const rows = [
  { title: "Everyday personal care", text: "Sealed miswak sticks to keep at home, in your bag and by the prayer mat.", href: "/products?category=miswak", cta: "Shop miswak", image: "/products/miswak.webp", contain: true },
  { title: "Namaz guides", text: "Namaz guides that walk through the prayer step by step.", href: "/products?q=namaz", cta: "Shop namaz guides", image: "/products/namaaz.webp", contain: true },
  { title: "Prayer caps", text: "Prayer caps in white knit, ribbed colours and soft black.", href: "/products?category=caps", cta: "Shop caps", image: "/products/caps-knit.webp", contain: false },
];

const covers = ["deen", "bikhre", "tohfa", "umrah", "miftah"];

export default function CollectionsSection() {
  return (
    <section className="bg-wash py-16 sm:py-24">
      <div className="wrap">
        <h2 className="h-section">More from the shop</h2>
        <div className="mt-10 grid gap-8 rounded-[4px] bg-olive p-6 text-white sm:p-10 lg:grid-cols-[1fr_2fr] lg:items-center">
          <div>
            <h3 className="text-3xl">Books</h3>
            <p className="mt-3 text-white/85">Fiqh, hadith, Umrah guidance, books for sisters and primers for young learners.</p>
            <Link href="/products?category=books" className="btn mt-6 border-white bg-white text-olive-deep hover:bg-sand">Browse books</Link>
          </div>
          <ul className="grid grid-cols-3 gap-3 sm:grid-cols-5">
            {covers.map((id, i) => (
              <li key={id} className={`relative aspect-[2/3] ${i > 2 ? "hidden sm:block" : ""}`}>
                <Image src={`/products/${id}.webp`} alt="" fill sizes="(min-width: 640px) 160px, 30vw" className="object-shadow object-contain object-bottom" />
              </li>
            ))}
          </ul>
        </div>

        <ul className="mt-6 divide-y divide-line border-y border-line">
          {rows.map((r) => (
            <li key={r.title}>
              <Link href={r.href} className="group grid grid-cols-[6.5rem_1fr] items-center gap-5 py-5 sm:grid-cols-[11rem_1fr_auto] sm:gap-8">
                <div className="relative aspect-[4/3] overflow-hidden rounded-[4px] bg-paper">
                  <Image src={r.image} alt="" fill sizes="176px" className={`${r.contain ? "object-contain p-2" : "object-cover"}`} />
                </div>
                <div>
                  <h3 className="text-xl sm:text-2xl">{r.title}</h3>
                  <p className="mt-1 text-muted">{r.text}</p>
                </div>
                <span className="col-start-2 inline-flex items-center gap-2 font-medium text-olive sm:col-start-3">
                  {r.cta} <ArrowRight className="size-4 transition-transform duration-300 group-hover:translate-x-1" aria-hidden />
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
