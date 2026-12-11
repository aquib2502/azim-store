"use client";

import { ArrowUpRight, Menu, Search, ShoppingBag, X } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { categoryPath } from "@/lib/listing";
import { mastheadCategories, type NavCategory } from "@/lib/shop";
import type { Settings } from "@/lib/types";
import { useGetCartQuery } from "@/store/store-api";
import CartDrawer from "./CartDrawer";
import SearchBar from "./SearchBar";

const allProducts = { href: "/products", label: "All products" };
const categoryLink = (c: NavCategory) => ({ href: categoryPath(c.slug), label: c.shortName });
const finder = { href: "/recommend", label: "AI recommendation" };

const iconButton = "relative grid size-11 place-items-center rounded-[4px] text-ivory transition-colors hover:bg-white/10";
// A brass rule draws in under a link on hover.
const navLink =
  "relative py-3 text-white/75 transition-colors hover:text-white after:absolute after:inset-x-0 after:bottom-2 after:h-px after:origin-left after:scale-x-0 after:bg-brass-light after:transition-transform after:duration-300 after:ease-out-expo hover:after:scale-x-100";

export default function Navbar({ shop, categories }: { shop: Settings; categories: NavCategory[] }) {
  const shopLinks = [allProducts, ...mastheadCategories(categories).map(categoryLink)];
  // The mobile menu keeps Home, since the wordmark is the only other way back on a phone.
  const links = [{ href: "/", label: "Home" }, allProducts, ...categories.map(categoryLink), finder];
  const router = useRouter();
  const [panel, setPanel] = useState<"menu" | "search" | null>(null);
  const [cartOpen, setCartOpen] = useState(false);
  const [query, setQuery] = useState("");
  const count = useGetCartQuery().data?.lines.reduce((sum, line) => sum + line.quantity, 0) ?? 0;
  const toggle = (name: "menu" | "search") => setPanel(panel === name ? null : name);

  // "/" opens search from anywhere, unless the person is already typing in a field.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement;
      if (e.key !== "/" || e.metaKey || e.ctrlKey || e.altKey) return;
      if (t.closest("input, textarea, select, [contenteditable]")) return;
      e.preventDefault();
      setPanel("search");
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  return (
    <header
      className="sticky top-0 z-30 border-b border-white/10 bg-olive-deep text-ivory [&_*:focus-visible]:outline-ivory"
      onKeyDown={(e) => e.key === "Escape" && setPanel(null)}
    >
      {/* A masthead: shop links on the left, the wordmark in the middle, tools on the right. */}
      <div className="wrap grid h-[72px] grid-cols-[1fr_minmax(0,auto)_1fr] items-center gap-4">
        <div className="flex items-center">
          <nav aria-label="Main" className="hidden xl:block">
            <ul className="flex items-center gap-6 text-[0.9375rem] font-medium whitespace-nowrap">
              {shopLinks.map((l) => (
                <li key={l.href}>
                  <Link href={l.href} className={`${navLink} inline-block`}>{l.label}</Link>
                </li>
              ))}
            </ul>
          </nav>
          <button type="button" className={`${iconButton} -ml-3 xl:hidden`} aria-label="Menu" aria-expanded={panel === "menu"} onClick={() => toggle("menu")}>
            {panel === "menu" ? <X className="size-5" strokeWidth={1.5} /> : <Menu className="size-5" strokeWidth={1.5} />}
          </button>
        </div>

        <Link href="/" className="flex min-w-0 flex-col items-center whitespace-nowrap" aria-label={`${shop.shopName}, home`} onClick={() => setPanel(null)}>
          <span className="max-w-full truncate font-display text-[1.75rem] leading-none font-medium text-ivory">
            {shop.shopName.split(/(&)/).map((part, i) => (part === "&" ? <span key={i} className="text-brass-light">&amp;</span> : part))}
          </span>
          {shop.tagline && (
            <span className="mt-1.5 flex max-w-full items-center gap-2 text-xs leading-none text-white/60">
              <span aria-hidden className="h-px w-4 shrink-0 bg-brass-light/70" />
              <span className="truncate">{shop.tagline}</span>
              <span aria-hidden className="h-px w-4 shrink-0 bg-brass-light/70" />
            </span>
          )}
        </Link>

        <div className="flex items-center justify-end gap-2">
          <Link
            href={finder.href}
            className="hidden h-10 items-center gap-1.5 rounded-[4px] border border-white/25 pr-3 pl-4 text-[0.9375rem] font-medium whitespace-nowrap text-ivory transition-colors hover:border-ivory hover:bg-white/10 xl:inline-flex"
          >
            {finder.label}
            <ArrowUpRight aria-hidden className="size-4 text-brass-light" strokeWidth={1.5} />
          </Link>
          <button
            type="button"
            className={`${iconButton} xl:flex xl:w-auto xl:items-center xl:gap-3 xl:px-3`}
            aria-label="Search products"
            aria-keyshortcuts="/"
            aria-expanded={panel === "search"}
            onClick={() => toggle("search")}
          >
            <Search className="size-5" strokeWidth={1.5} />
            <span aria-hidden className="hidden items-center gap-3 text-[0.9375rem] font-medium text-white/75 xl:flex">
              Search
              <kbd className="rounded-[2px] border border-white/25 px-1.5 font-sans text-xs leading-5 text-white/60">/</kbd>
            </span>
          </button>
          <button type="button" className={`${iconButton} -mr-3 xl:mr-0`} aria-label={`Cart, ${count} items`} onClick={() => { setPanel(null); setCartOpen(true); }}>
            <ShoppingBag className="size-5" strokeWidth={1.5} />
            {count > 0 && (
              <span className="absolute top-0.5 right-0 grid min-w-5 place-items-center rounded-full bg-brass-light px-1 text-[11px] leading-5 font-medium text-olive-deep tabular-nums">{count}</span>
            )}
          </button>
        </div>
      </div>

      {panel === "search" && (
        <form
          className="border-t border-white/10 bg-olive-deep"
          role="search"
          onSubmit={(e) => {
            e.preventDefault();
            router.push(`/products?q=${encodeURIComponent(query.trim())}`);
            setPanel(null);
            setQuery("");
          }}
        >
          <div className="wrap flex gap-2 py-3">
            <SearchBar value={query} onChange={setQuery} autoFocus />
            <button className="btn border-ivory bg-ivory text-olive-deep hover:border-white hover:bg-white" type="submit">Search</button>
          </div>
        </form>
      )}

      {panel === "menu" && (
        <nav aria-label="Mobile" className="max-h-[calc(100dvh-72px)] overflow-y-auto border-t border-white/10 bg-olive-deep xl:hidden">
          <ul className="wrap divide-y divide-white/10 py-2">
            {links.map((l) => (
              <li key={l.href}>
                <Link href={l.href} onClick={() => setPanel(null)} className="block py-4 font-display text-xl text-ivory">{l.label}</Link>
              </li>
            ))}
          </ul>
        </nav>
      )}

      <CartDrawer open={cartOpen} onClose={() => setCartOpen(false)} />
    </header>
  );
}
