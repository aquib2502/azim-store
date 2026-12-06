import { MessageCircle, Phone } from "lucide-react";
import Link from "next/link";
import { categories } from "@/data/categories";
import { store } from "@/data/store";

const item = "inline-flex items-center gap-2 py-2 text-white/80 underline-offset-4 hover:text-white hover:underline";

export default function Footer() {
  return (
    <footer className="bg-olive-deep text-white">
      <div className="wrap grid gap-10 py-14 sm:grid-cols-2 lg:grid-cols-[2fr_1fr_1fr_1.3fr]">
        <div>
          <p className="font-display text-3xl">{store.name}</p>
          <p className="mt-3 max-w-xs text-white/80">Islamic books, prayer caps, miswak, attar and bakhoor for everyday life.</p>
        </div>
        <nav aria-label="Footer">
          <h2 className="mb-3 text-xl">Explore</h2>
          <ul>
            <li><Link className={item} href="/">Home</Link></li>
            <li><Link className={item} href="/products">All products</Link></li>
            <li><Link className={item} href="/recommend">AI recommendation</Link></li>
          </ul>
        </nav>
        <nav aria-label="Categories">
          <h2 className="mb-3 text-xl">Categories</h2>
          <ul>
            {categories.map((c) => (
              <li key={c.id}><Link className={item} href={`/products?category=${c.id}`}>{c.name}</Link></li>
            ))}
          </ul>
        </nav>
        <div>
          <h2 className="mb-3 text-xl">Contact</h2>
          <ul>
            <li><a className={item} href={store.phoneHref}><Phone className="size-4" aria-hidden /> {store.phone}</a></li>
            <li><a className={item} href={store.whatsappHref} target="_blank" rel="noreferrer"><MessageCircle className="size-4" aria-hidden /> Message on WhatsApp</a></li>
          </ul>
          <p className="mt-2 text-sm text-white/70">Address and opening hours to be added.</p>
        </div>
      </div>
      <div className="border-t border-white/15">
        <p className="wrap py-5 text-sm text-white/70">© {new Date().getFullYear()} Azim &amp; Company. Demonstration website.</p>
      </div>
    </footer>
  );
}
