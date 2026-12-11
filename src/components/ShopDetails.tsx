import { MessageCircle } from "lucide-react";
import { telHref, whatsappHref } from "@/lib/shop";
import type { Settings } from "@/lib/types";

/** The shop's settings on the contact page. A detail the owner has not given is left out. */
export default function ShopDetails({ shop }: { shop: Settings }) {
  const details = [
    { term: "Phone", value: shop.phone && <a className="text-link" href={telHref(shop.phone)}>{shop.phone}</a> },
    { term: "Address", value: shop.address },
    { term: "Opening hours", value: shop.openingHours },
  ].filter((detail) => detail.value);

  return (
    <aside aria-label="Shop details" className="bg-wash p-6 lg:sticky lg:top-24">
      <a href={whatsappHref(shop.whatsappNumber)} target="_blank" rel="noopener noreferrer" className="btn btn-primary w-full">
        <MessageCircle aria-hidden className="size-4" strokeWidth={1.5} /> Message on WhatsApp
      </a>
      {details.length > 0 && (
        <dl className="mt-6 space-y-4">
          {details.map(({ term, value }) => (
            <div key={term}>
              <dt className="text-sm text-muted">{term}</dt>
              <dd className="whitespace-pre-line">{value}</dd>
            </div>
          ))}
        </dl>
      )}
    </aside>
  );
}
