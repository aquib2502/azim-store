"use client";

import { X } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { formatPaise } from "@/lib/money";
import { stockMessage } from "@/lib/stock";
import type { CartLine } from "@/lib/types";
import { maxQuantity } from "@/lib/variants";
import { useGetCartQuery, useSetCartLineMutation } from "@/store/store-api";
import QuantitySelector from "./QuantitySelector";

const description = ({ size, colourName }: CartLine) => [size && `Size ${size}`, colourName].filter(Boolean).join(", ");

export default function CartDrawer({ open, onClose }: { open: boolean; onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  const { data, isError, isFetching, refetch } = useGetCartQuery();
  const [setCartLine] = useSetCartLineMutation();
  const [failed, setFailed] = useState(false);

  const lines = data?.lines ?? [];
  const counted = lines.filter((l) => l.available);
  const total = counted.reduce((sum, l) => sum + (l.unitPricePaise ?? 0) * l.quantity, 0);
  const priced = counted.some((l) => l.unitPricePaise !== null);
  const unpriced = counted.filter((l) => l.unitPricePaise === null).length;

  const change = (variantId: string, quantity: number) => {
    setFailed(false);
    setCartLine({ variantId, quantity }).unwrap().catch(() => setFailed(true));
  };

  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (open && !d.open) {
      d.showModal();
      // Price and stock may have changed since the cart was last read.
      void refetch();
    }
    if (!open && d.open) d.close();
  }, [open, refetch]);

  return (
    <dialog ref={ref} className="drawer bg-paper text-ink" aria-labelledby="cart-title" onClose={onClose} onClick={(e) => e.target === ref.current && onClose()}>
      <div className="flex h-full flex-col">
        <div className="flex items-center justify-between border-b border-line px-5 py-3">
          <h2 id="cart-title" className="text-2xl">Your cart</h2>
          <button type="button" onClick={onClose} aria-label="Close cart" className="grid size-11 place-items-center rounded-[4px] hover:bg-wash">
            <X className="size-5" />
          </button>
        </div>

        {!data ? (
          <div className="flex flex-1 flex-col items-start justify-center gap-5 px-5" role="status">
            {isError && !isFetching ? (
              <>
                <p className="text-muted">Your cart did not load.</p>
                <button type="button" className="btn btn-primary" onClick={() => refetch()}>Try again</button>
              </>
            ) : (
              <p className="text-muted">Loading your cart</p>
            )}
          </div>
        ) : lines.length === 0 ? (
          <div className="flex flex-1 flex-col items-start justify-center gap-5 px-5">
            <p className="text-muted">Your cart is empty. Add a book, a cap or a miswak to see it here.</p>
            <Link href="/products" onClick={onClose} className="btn btn-primary">Browse products</Link>
          </div>
        ) : (
          <>
            <ul className="flex-1 divide-y divide-line overflow-y-auto px-5">
              {lines.map((line) => {
                const options = description(line);
                const stock = stockMessage(line.stock);
                return (
                  <li key={line.variantId} className="flex gap-4 py-4">
                    <div className="relative h-24 w-20 shrink-0 bg-wash">
                      {line.image && <Image src={line.image.media.path} alt="" fill sizes="80px" className="object-contain p-1.5" />}
                    </div>
                    <div className="min-w-0 flex-1 wrap-anywhere">
                      <Link href={`/products/${line.slug}`} onClick={onClose} className="leading-snug font-medium hover:underline">{line.productTitle}</Link>
                      {options && <p className="mt-1 text-sm text-muted">{options}</p>}
                      {line.available ? (
                        <p className="mt-1 text-sm text-muted">
                          {formatPaise(line.unitPricePaise)}
                          {stock && <span className="font-medium text-brass"> · {stock}</span>}
                        </p>
                      ) : (
                        <p className="mt-1 text-sm font-medium">Unavailable. Not counted in the total.</p>
                      )}
                      <div className="mt-2 flex items-center justify-between gap-3">
                        {line.available ? (
                          <QuantitySelector value={line.quantity} max={maxQuantity(line.stock)} onChange={(n) => change(line.variantId, n)} label={line.productTitle} />
                        ) : (
                          <span />
                        )}
                        <button type="button" aria-label={`Remove ${line.productTitle}`} className="min-h-11 text-sm text-muted underline underline-offset-4 hover:text-ink" onClick={() => change(line.variantId, 0)}>Remove</button>
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>
            <div className="border-t border-line px-5 py-5">
              <p role="status" className="text-sm font-medium">
                {failed && <span className="mb-3 block">The cart was not updated. Try again.</span>}
              </p>
              <p className="flex justify-between font-semibold">
                <span>Total of priced items</span>
                <span className="tabular-nums">{priced ? formatPaise(total) : "On request"}</span>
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
