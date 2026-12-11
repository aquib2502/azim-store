"use client";

import { useRouter } from "next/navigation";
import { createContext, useContext, useLayoutEffect, useOptimistic, useRef, useState, useTransition } from "react";
import { categoryPath, changeListing, listingHref } from "@/lib/listing";
import type { ProductQuery } from "@/lib/types";

type ListingState = {
  /** What the person has chosen: ahead of the products on screen while they load. */
  query: ProductQuery;
  /** What the address says now. */
  loaded: ProductQuery;
  /** Goes up on every "Clear", even one that leaves the address as it was. */
  cleared: number;
  pending: boolean;
  apply: (patch: Partial<ProductQuery>, options?: { replace?: boolean }) => void;
  chooseCategory: (slug: string | undefined) => void;
  clear: () => void;
};

const Context = createContext<ListingState | null>(null);

export function useListing() {
  const state = useContext(Context);
  if (!state) throw new Error("useListing needs a ListingProvider");
  return state;
}

type Props = { basePath: string; fixedCategory?: string; query: ProductQuery; children: React.ReactNode };

/** The address is the state. Every control changes it through here, and Back undoes the change. */
export function ListingProvider({ basePath, fixedCategory, query, children }: Props) {
  const router = useRouter();
  const [pending, start] = useTransition();
  const [chosen, choose] = useOptimistic(query);
  // A second change made before the first has loaded must build on it, not on the old address.
  const latest = useRef(chosen);
  useLayoutEffect(() => {
    latest.current = chosen;
  }, [chosen]);

  function go(next: ProductQuery, href: string, replace = false) {
    latest.current = next;
    start(() => {
      choose(next);
      router[replace ? "replace" : "push"](href, { scroll: false });
    });
  }

  const apply: ListingState["apply"] = (patch, options) => {
    const next = changeListing(latest.current, patch);
    const href = listingHref(basePath, next, fixedCategory);
    if (href !== listingHref(basePath, latest.current, fixedCategory)) go(next, href, options?.replace);
  };

  // Sizes and colours belong to a category, so they do not follow into another.
  const chooseCategory: ListingState["chooseCategory"] = (slug) => {
    if (slug === latest.current.category) return;
    const next = changeListing(latest.current, { category: slug, size: undefined, colour: undefined });
    if (!fixedCategory) go(next, listingHref(basePath, next));
    else go(next, listingHref(slug ? categoryPath(slug) : "/products", next, slug));
  };

  const [cleared, setCleared] = useState(0);
  const clear = () => {
    setCleared((n) => n + 1);
    apply({
      q: undefined,
      category: fixedCategory,
      size: undefined,
      colour: undefined,
      minPrice: undefined,
      maxPrice: undefined,
      availability: undefined,
    });
  };

  return <Context.Provider value={{ query: chosen, loaded: query, cleared, pending, apply, chooseCategory, clear }}>{children}</Context.Provider>;
}

/** Dims the products on screen while the next set loads. */
export function Results({ children }: { children: React.ReactNode }) {
  const { pending } = useListing();
  return (
    <div aria-busy={pending} className={`transition-opacity duration-200 ${pending ? "opacity-50 delay-150" : ""}`}>
      {children}
    </div>
  );
}

export function ClearButton({ className, children }: { className: string; children: React.ReactNode }) {
  const { clear } = useListing();
  return (
    <button type="button" className={className} onClick={clear}>
      {children}
    </button>
  );
}
