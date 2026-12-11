import { MessageCircle, Phone } from "lucide-react";
import Link from "next/link";
import { categoryHref, telHref, whatsappHref, type NavCategory } from "@/lib/shop";
import type { PageLink, Settings } from "@/lib/types";

const item = "inline-flex items-center gap-2 py-2 text-white/80 underline-offset-4 hover:text-white hover:underline";

export default function Footer({ shop, categories, pages }: { shop: Settings; categories: NavCategory[]; pages: PageLink[] }) {
  return (
    <footer className="bg-olive-deep wrap-anywhere text-white">
      <div className="wrap grid gap-10 py-14 sm:grid-cols-2 lg:grid-cols-[2fr_1fr_1fr_1.3fr]">
        <div>
          <p className="font-display text-3xl">{shop.shopName}</p>
          {shop.footerBlurb && <p className="mt-3 max-w-xs text-white/80">{shop.footerBlurb}</p>}
        </div>
        <nav aria-label="Footer">
          <h2 className="mb-3 text-xl">Explore</h2>
          <ul>
            <li><Link className={item} href="/">Home</Link></li>
            <li><Link className={item} href="/products">All products</Link></li>
            <li><Link className={item} href="/recommend">AI recommendation</Link></li>
            {pages.map((p) => (
              <li key={p.slug}><Link className={item} href={`/${p.slug}`}>{p.title}</Link></li>
            ))}
          </ul>
        </nav>
        {categories.length > 0 ? (
          <nav aria-label="Categories">
            <h2 className="mb-3 text-xl">Categories</h2>
            <ul>
              {categories.map((c) => (
                <li key={c.slug}><Link className={item} href={categoryHref(c.slug)}>{c.name}</Link></li>
              ))}
            </ul>
          </nav>
        ) : (
          // Holds the place on wide screens, so the other columns do not move.
          <div aria-hidden className="hidden lg:block" />
        )}
        <div>
          <h2 className="mb-3 text-xl">Contact</h2>
          <ul>
            {shop.phone && (
              <li><a className={item} href={telHref(shop.phone)}><Phone className="size-4" aria-hidden /> {shop.phone}</a></li>
            )}
            <li><a className={item} href={whatsappHref(shop.whatsappNumber)} target="_blank" rel="noreferrer"><MessageCircle className="size-4" aria-hidden /> Message on WhatsApp</a></li>
          </ul>
          {shop.address || shop.openingHours ? (
            <div className="mt-2 space-y-2 text-sm whitespace-pre-line text-white/70">
              {shop.address && <p>{shop.address}</p>}
              {shop.openingHours && <p>{shop.openingHours}</p>}
            </div>
          ) : (
            <p className="mt-2 text-sm text-white/70">Address and opening hours to be added.</p>
          )}
        </div>
      </div>
      <div className="border-t border-white/15">
        <p className="wrap py-5 text-sm text-white/70">© {new Date().getFullYear()} Azim &amp; Company. Demonstration website.</p>
      </div>
    </footer>
  );
}
