"use client";

import { X } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef } from "react";
import { products } from "@/data/products";
import { setQuantity, useCart } from "@/lib/cart";
import { formatPrice } from "@/lib/catalog";
import QuantitySelector from "./QuantitySelector";

export default function CartDrawer({ open, onClose }: { open: boolean; onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  const cart = useCart();
  const lines = products.filter((p) => cart[p.id]).map((p) => ({ product: p, qty: cart[p.id] }));
  const total = lines.reduce((sum, l) => sum + (l.product.price ?? 0) * l.qty, 0);
  const unpriced = lines.filter((l) => l.product.price === undefined).length;

  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (open && !d.open) d.showModal();
    if (!open && d.open) d.close();
  }, [open]);

  return (
    <dialog ref={ref} className="drawer bg-paper text-ink" aria-labelledby="cart-title" onClose={onClose} onClick={(e) => e.target === ref.current && onClose()}>
      <div className="flex h-full flex-col">
        <div className="flex items-center justify-between border-b border-line px-5 py-3">
          <h2 id="cart-title" className="text-2xl">Your cart</h2>
          <button type="button" onClick={onClose} aria-label="Close cart" className="grid size-11 place-items-center rounded-[4px] hover:bg-wash">
            <X className="size-5" />
          </button>
        </div>

        {lines.length === 0 ? (
          <div className="flex flex-1 flex-col items-start justify-center gap-5 px-5">
            <p className="text-muted">Your cart is empty. Add a book, a cap or a miswak to see it here.</p>
            <Link href="/products" onClick={onClose} className="btn btn-primary">Browse products</Link>
          </div>
        ) : (
          <>
            <ul className="flex-1 divide-y divide-line overflow-y-auto px-5">
              {lines.map(({ product, qty }) => (
                <li key={product.id} className="flex gap-4 py-4">
                  <div className="relative h-24 w-20 shrink-0 bg-wash">
                    <Image src={product.image} alt="" fill sizes="80px" className="object-contain p-1.5" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <Link href={`/products/${product.slug}`} onClick={onClose} className="leading-snug font-medium hover:underline">{product.name}</Link>
                    <p className="mt-1 text-sm text-muted">{formatPrice(product.price)}</p>
                    <div className="mt-2 flex items-center justify-between">
                      <QuantitySelector value={qty} onChange={(n) => setQuantity(product.id, n)} label={product.name} />
                      <button type="button" className="min-h-11 text-sm text-muted underline underline-offset-4 hover:text-ink" onClick={() => setQuantity(product.id, 0)}>Remove</button>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
            <div className="border-t border-line px-5 py-5">
              <p className="flex justify-between font-semibold">
                <span>Total of priced items</span>
                <span>{total > 0 ? `₹${total.toLocaleString("en-IN")}` : "On request"}</span>
              </p>
              {unpriced > 0 && (
                <p className="mt-1 text-sm text-muted">Plus {unpriced} {unpriced === 1 ? "item" : "items"} priced on request.</p>
              )}
              <p className="mt-4 rounded-[4px] bg-wash p-3 text-sm text-muted">This is a demonstration store. Checkout is not connected and no order will be placed.</p>
              <button type="button" onClick={onClose} className="btn btn-primary mt-3 w-full">Continue shopping</button>
            </div>
          </>
        )}
      </div>
    </dialog>
  );
}
