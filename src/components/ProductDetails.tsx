"use client";

import { Check } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { store } from "@/data/store";
import { addToCart } from "@/lib/cart";
import { formatPrice, getCategory } from "@/lib/catalog";
import type { Product } from "@/lib/legacy-types";
import ProductImage from "./ProductImage";
import QuantitySelector from "./QuantitySelector";

export default function ProductDetails({ product }: { product: Product }) {
  const [qty, setQty] = useState(1);
  const [added, setAdded] = useState(0);
  const category = getCategory(product.category);

  return (
    <div className="grid gap-8 lg:grid-cols-[1.1fr_1fr] lg:gap-16">
      <div className="relative aspect-square overflow-hidden rounded-[4px] bg-wash lg:max-h-[640px] lg:w-full">
        <ProductImage product={product} sizes="(min-width: 1024px) 660px, 100vw" eager />
      </div>
      <div className="lg:py-6">
        <Link href={`/products?category=${category.id}`} className="text-link">{category.name}</Link>
        <h1 className="mt-1 text-3xl leading-tight sm:text-[2.5rem]">{product.name}</h1>
        <p className={`mt-4 ${product.price === undefined ? "text-lg text-muted" : "text-2xl font-semibold"}`}>{formatPrice(product.price)}</p>
        <p className="mt-5 max-w-[60ch] leading-relaxed text-muted">{product.description}</p>

        <div className="mt-8 flex flex-wrap gap-3">
          <QuantitySelector value={qty} onChange={setQty} label={product.name} />
          <button type="button" className="btn btn-primary min-w-48 flex-1 sm:flex-none" onClick={() => { addToCart(product.id, qty); setAdded(qty); }}>
            Add to cart
          </button>
        </div>
        <p role="status" className="mt-3 min-h-6 text-sm font-medium text-olive">
          {added > 0 && (
            <span className="inline-flex items-center gap-2">
              <Check className="size-4 shrink-0" aria-hidden /> Added {added} to your cart. This demo does not place orders.
            </span>
          )}
        </p>

        <div className="mt-6 border-t border-line pt-5">
          <p className="text-muted">Questions about price or availability?</p>
          <a href={store.whatsappHref} target="_blank" rel="noreferrer" className="text-link">Message {store.name} on WhatsApp</a>
        </div>
      </div>
    </div>
  );
}
