"use client";

import { MessageCircle } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { formatPaise } from "@/lib/money";
import { whatsappHref } from "@/lib/shop";
import { stockMessage } from "@/lib/stock";
import type { CartLine } from "@/lib/types";
import { maxQuantity } from "@/lib/variants";
import { buildWhatsAppMessage, buildWhatsAppUrl, productUrl } from "@/lib/whatsapp";
import { useShop, useSiteUrl } from "@/store/Providers";
import { useGetCartQuery, useSetCartLineMutation } from "@/store/store-api";
import QuantitySelector from "../QuantitySelector";

const options = ({ size, colourName }: CartLine) => [size && `Size ${size}`, colourName].filter(Boolean).join(", ");

/**
 * The server cart, in the drawer and on /cart. It is read again each time it appears and when the
 * shopper returns to the tab, since price and stock may have changed.
 */
export default function CartContents({ page = false, onNavigate }: { page?: boolean; onNavigate?: () => void }) {
  const shop = useShop();
  const siteUrl = useSiteUrl();
  const { data, isError, isFetching, fulfilledTimeStamp = 0, refetch } = useGetCartQuery(undefined, {
    refetchOnMountOrArgChange: true,
    refetchOnFocus: true,
  });
  const [setCartLine] = useSetCartLineMutation();
  const [failed, setFailed] = useState(false);
  const [openedAt] = useState(() => Date.now());
  // The list from before this appeared must not be sent. Later re-reads leave the link in place, or a
  // click that brings the window back would land on a button that has just replaced it.
  const checking = fulfilledTimeStamp < openedAt && (isFetching || !isError);

  const change = (variantId: string, quantity: number) => {
    setFailed(false);
    setCartLine({ variantId, quantity })
      .unwrap()
      // A change that went through proves the API is back, so drop the "could not be refreshed" note.
      .then(
        () => {
          if (isError) void refetch();
        },
        () => setFailed(true),
      );
  };

  // The drawer fills its height; the page flows.
  const centred = `flex flex-col items-start gap-5 ${page ? "py-10" : "flex-1 justify-center px-5"}`;

  if (!data) {
    return (
      <div className={centred} role="status">
        {isError && !isFetching ? (
          <>
            <p className="text-muted">Your cart did not load.</p>
            <button type="button" className="btn btn-primary" onClick={() => refetch()}>Try again</button>
            <a className="text-link" href={whatsappHref(shop.whatsappNumber)} target="_blank" rel="noopener noreferrer">Message us on WhatsApp</a>
          </>
        ) : (
          <p className="text-muted">Loading your cart</p>
        )}
      </div>
    );
  }

  const { lines } = data;
  if (lines.length === 0) {
    return (
      <div className={centred}>
        <p className="text-muted">Your cart is empty. Add a book, a cap or a miswak to see it here.</p>
        <Link href="/products" onClick={onNavigate} className="btn btn-primary">Browse products</Link>
      </div>
    );
  }

  // What can be bought now: the total and the message are made of these alone.
  const counted = lines.filter((l) => l.available);
  const total = counted.reduce((sum, l) => sum + (l.unitPricePaise ?? 0) * l.quantity, 0);
  const unpriced = counted.filter((l) => l.unitPricePaise === null).length;
  const somePriced = counted.length > unpriced;
  const buyHref =
    counted.length > 0 &&
    buildWhatsAppUrl(
      shop.whatsappNumber,
      buildWhatsAppMessage(
        counted.map((l) => ({
          title: l.productTitle,
          size: l.size,
          colour: l.colourName,
          unitPricePaise: l.unitPricePaise,
          quantity: l.quantity,
          url: productUrl(siteUrl, l.slug),
        })),
      ),
    );

  return (
    <div className={page ? "mt-6 grid gap-8 lg:grid-cols-[minmax(0,1fr)_22rem] lg:items-start lg:gap-12" : "flex min-h-0 flex-1 flex-col"}>
      <ul className={`divide-y divide-line ${page ? "border-y border-line" : "min-h-32 flex-1 overflow-y-auto px-5"}`}>
        {lines.map((line) => {
          const chosen = options(line);
          const stock = stockMessage(line.stock);
          // A hidden product is sent as unavailable with no price, and its page is a 404.
          const hasPage = line.available || line.unitPricePaise !== null;
          return (
            <li key={line.variantId} className={`flex gap-4 py-4 ${page ? "sm:gap-6 sm:py-5" : ""}`}>
              <div className={`relative h-24 w-20 shrink-0 bg-wash ${page ? "sm:h-32 sm:w-28" : ""}`}>
                {line.image && <Image src={line.image.media.path} alt="" fill sizes="112px" className="object-contain p-1.5" />}
              </div>
              <div className="min-w-0 flex-1 wrap-anywhere">
                {hasPage ? (
                  <Link href={`/products/${line.slug}`} onClick={onNavigate} className="-my-3 inline-block py-3 leading-snug font-medium hover:underline">{line.productTitle}</Link>
                ) : (
                  <p className="leading-snug font-medium">{line.productTitle}</p>
                )}
                {chosen && <p className="mt-1 text-sm text-muted">{chosen}</p>}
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

      <div className={page ? "lg:sticky lg:top-24 lg:bg-wash lg:p-6" : "border-t border-line px-5 py-4"}>
        {/* Always present, so what appears inside it is announced. */}
        <div role="status" className="text-sm font-medium">
          {failed && <p className="mb-3">The cart was not updated. Try again.</p>}
          {isError && !isFetching && (
            <p className="mb-3">
              Price and stock could not be refreshed, so these may be out of date.{" "}
              <button type="button" className="min-h-11 text-olive underline underline-offset-4" onClick={() => refetch()}>Refresh</button>
            </p>
          )}
        </div>
        {buyHref ? (
          <>
            <p className="flex justify-between gap-4 font-semibold">
              <span>{somePriced && unpriced > 0 ? "Total of priced items" : "Total"}</span>
              <span className="tabular-nums">{somePriced ? formatPaise(total) : "On request"}</span>
            </p>
            {somePriced && unpriced > 0 && (
              <p className="mt-1 text-sm text-muted">Plus {unpriced} {unpriced === 1 ? "item" : "items"} priced on request.</p>
            )}
            {checking ? (
              <button type="button" disabled className="btn btn-primary mt-4 w-full">Checking your cart</button>
            ) : (
              <a href={buyHref} target="_blank" rel="noopener noreferrer" className="btn btn-primary mt-4 w-full">
                <MessageCircle aria-hidden className="size-4" strokeWidth={1.5} /> Buy on WhatsApp
              </a>
            )}
            <p className="mt-2 text-sm text-muted">
              Opens a chat with your list written out, for you to send. No order is placed on this site.
              {counted.length < lines.length && " Unavailable items are left out."}
            </p>
          </>
        ) : (
          <>
            <p className="font-semibold">Nothing here can be bought right now.</p>
            <a className="text-link" href={whatsappHref(shop.whatsappNumber)} target="_blank" rel="noopener noreferrer">Ask us on WhatsApp</a>
          </>
        )}
        <div className="mt-1 flex flex-wrap justify-between gap-x-4">
          {page ? (
            <Link href="/products" className="text-link">Continue shopping</Link>
          ) : (
            <>
              <Link href="/cart" onClick={onNavigate} className="text-link">View cart</Link>
              <button type="button" onClick={onNavigate} className="text-link">Continue shopping</button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
